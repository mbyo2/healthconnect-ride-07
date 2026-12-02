/**
 * Corporate credit accounts — pure client-side logic for the employer
 * credit path (migration 20261204_corporate_credit_accounts.sql).
 *
 * The money rules live server-side in the corporate RPCs; this module
 * is the exact mirror used for previews, ageing display and the
 * statement file, and it is what the unit tests pin down:
 *  - allocatePaymentsFifo / computeAgeing: payments settle the oldest
 *    charges first, so each charge's unpaid remainder ages from its
 *    own charge date into the standard aged-debtors buckets
 *    (current 0-30, 31-60, 61-90, 90+ days).
 *  - statementOutstanding / statementPreviewOutstanding: what a
 *    company still owes on a statement, and the live preview while a
 *    payment amount is being typed.
 *  - validateStatementPaymentInput: mirrors
 *    record_corporate_statement_payment's own rules so a refusal is
 *    instant and explained in place, never a silent spinner.
 *  - validateCorporateAccountInput: the open/edit account form rules —
 *    above all, opening an account requires a real, positive credit
 *    limit (an untouched field must never become a silent K0.00).
 *  - buildStatementCsv: the itemised statement file the facility
 *    sends the company.
 */
import { round2 } from "@/lib/nhimaClaims";

export type CorporateAccountStatus = "active" | "suspended";
export type CorporateStatementStatus =
  | "open"
  | "issued"
  | "partially_paid"
  | "paid";

export interface CorporateChargeLike {
  id?: string;
  amount: number;
  charge_date: string; // yyyy-mm-dd
  created_at?: string;
}

export interface CorporateStatementLike {
  status: string;
  total_amount: number;
  paid_amount?: number | null;
}

export const ACCOUNT_STATUS_LABELS: Record<string, string> = {
  active: "Active",
  suspended: "Suspended",
};

export const STATEMENT_STATUS_LABELS: Record<string, string> = {
  open: "Open",
  issued: "Issued",
  partially_paid: "Partially paid",
  paid: "Paid",
};

/** Whole days between two yyyy-mm-dd dates (b - a), UTC-safe. */
export function daysBetween(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.floor(ms / 86_400_000);
}

/**
 * Allocate a total paid amount across charges oldest-first (FIFO) —
 * the same allocation corporate_account_ageing performs in SQL
 * (ORDER BY charge_date, created_at, id). Returns the paid amount
 * assigned to each charge, in the sorted order.
 */
export function allocatePaymentsFifo(
  charges: CorporateChargeLike[],
  totalPaid: number,
): { charge: CorporateChargeLike; paidAlloc: number; owed: number }[] {
  const sorted = [...charges].sort((x, y) => {
    if (x.charge_date !== y.charge_date) return x.charge_date < y.charge_date ? -1 : 1;
    const xc = x.created_at ?? "";
    const yc = y.created_at ?? "";
    if (xc !== yc) return xc < yc ? -1 : 1;
    return (x.id ?? "") < (y.id ?? "") ? -1 : 1;
  });
  let remaining = round2(Math.max(0, totalPaid));
  return sorted.map((charge) => {
    const paidAlloc = round2(Math.min(charge.amount, remaining));
    remaining = round2(remaining - paidAlloc);
    return { charge, paidAlloc, owed: round2(charge.amount - paidAlloc) };
  });
}

export interface AgeingBuckets {
  current: number;
  days_31_60: number;
  days_61_90: number;
  days_90_plus: number;
  total_outstanding: number;
}

/**
 * Aged-debtors buckets for an account: every charge's unpaid remainder
 * (after FIFO payment allocation) bucketed by days since its charge
 * date — current (0-30), 31-60, 61-90, 90+. Mirrors the SQL in
 * corporate_account_ageing exactly.
 */
export function computeAgeing(
  charges: CorporateChargeLike[],
  totalPaid: number,
  today: string,
): AgeingBuckets {
  const buckets: AgeingBuckets = {
    current: 0,
    days_31_60: 0,
    days_61_90: 0,
    days_90_plus: 0,
    total_outstanding: 0,
  };
  for (const { charge, owed } of allocatePaymentsFifo(charges, totalPaid)) {
    if (owed <= 0) continue;
    const age = daysBetween(charge.charge_date, today);
    if (age <= 30) buckets.current = round2(buckets.current + owed);
    else if (age <= 60) buckets.days_31_60 = round2(buckets.days_31_60 + owed);
    else if (age <= 90) buckets.days_61_90 = round2(buckets.days_61_90 + owed);
    else buckets.days_90_plus = round2(buckets.days_90_plus + owed);
    buckets.total_outstanding = round2(buckets.total_outstanding + owed);
  }
  return buckets;
}

/** What the company still owes on one statement. Never negative. */
export function statementOutstanding(statement: CorporateStatementLike): number {
  return Math.max(0, round2(statement.total_amount - (statement.paid_amount ?? 0)));
}

/**
 * "Still owed after this payment" preview: the statement's outstanding
 * balance minus the amount being typed. Blank/invalid input previews
 * the current outstanding.
 */
export function statementPreviewOutstanding(
  statement: CorporateStatementLike,
  amountInput: string,
): number {
  const amount = Number(amountInput);
  if (!amountInput.trim() || !Number.isFinite(amount) || amount <= 0) {
    return statementOutstanding(statement);
  }
  return Math.max(0, round2(statementOutstanding(statement) - amount));
}

/**
 * Client-side statement-payment validation — mirrors
 * record_corporate_statement_payment's rules so a refusal is instant
 * and explained in place. Returns a plain-language problem, or null
 * when the input is valid.
 */
export function validateStatementPaymentInput(input: {
  amount: string;
  reference: string;
}): string | null {
  const amount = Number(input.amount);
  if (!input.amount.trim() || !Number.isFinite(amount) || amount <= 0) {
    return "Enter the amount the company actually paid.";
  }
  if (!input.reference.trim()) {
    return "Add the payment reference so this payment can be traced later.";
  }
  return null;
}

/**
 * Client-side validation for the open/edit company account form.
 * Returns a plain-language problem, or null when the input is valid.
 *
 * Opening an account with an empty or zero credit limit was a real
 * trap (rendered pass, 2026-12-02): the limit field's placeholder read
 * as a pre-filled value, so an untouched field silently opened the
 * account with a K0.00 limit. On create the limit must therefore be a
 * real, positive agreement. Editing an existing account may still set
 * the limit to zero (a deliberate freeze), but never blank or negative.
 * Settlement terms must be typed in both modes — an untouched or
 * cleared field is refused instead of silently assuming 30 days.
 */
export function validateCorporateAccountInput(
  input: {
    company_name: string;
    credit_limit: string;
    settlement_terms_days: string;
  },
  mode: "create" | "edit",
): string | null {
  if (!input.company_name.trim()) {
    return "Enter the company name.";
  }
  const limitText = input.credit_limit.trim();
  const limit = Number(limitText);
  if (mode === "create") {
    if (!limitText || !Number.isFinite(limit) || limit <= 0) {
      return "Enter the credit limit the company has agreed — it can't be zero.";
    }
  } else if (!limitText || !Number.isFinite(limit) || limit < 0) {
    return "Enter a credit limit of zero or more.";
  }
  const termsText = input.settlement_terms_days.trim();
  const terms = Number(termsText);
  if (!termsText || !Number.isFinite(terms) || terms < 0) {
    return "Enter the settlement terms in days — how long the company has to pay each statement.";
  }
  return null;
}

/**
 * Would posting `amount` breach the credit limit? Mirrors
 * post_bill_to_corporate_account: exposure is all charges less all
 * payments, and a posting may reach the limit but never pass it.
 */
export function wouldExceedCreditLimit(
  creditLimit: number,
  outstanding: number,
  amount: number,
): boolean {
  return round2(outstanding + amount) > round2(creditLimit) + 0.005;
}

export function availableCredit(creditLimit: number, outstanding: number): number {
  return round2(creditLimit - outstanding);
}

export interface StatementCsvCharge {
  charge_date: string;
  patient_name: string;
  employee_number: string;
  invoice_number: string;
  description: string;
  amount: number;
}

export interface StatementCsvStatement {
  statement_number: string;
  period_start: string;
  period_end: string;
  due_date?: string | null;
  total_amount: number;
  paid_amount?: number | null;
}

const csvCell = (value: string | number | null | undefined): string => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Build the itemised statement file sent to the company: one row per
 * charge (date, patient, employee number, invoice, services, amount),
 * then the statement totals. Amounts reconcile exactly to the
 * statement total — the charges were linked to the statement by
 * generate_corporate_statement and sum to its total by construction.
 */
export function buildStatementCsv(
  account: { company_name: string },
  statement: StatementCsvStatement,
  charges: StatementCsvCharge[],
  facilityName: string,
): string {
  const header = [
    "Statement Number",
    "Facility",
    "Company",
    "Period Start",
    "Period End",
    "Due Date",
    "Charge Date",
    "Patient",
    "Employee Number",
    "Invoice Number",
    "Services",
    "Amount (ZMW)",
  ];
  const rows = charges.map((c) =>
    [
      statement.statement_number,
      facilityName,
      account.company_name,
      statement.period_start,
      statement.period_end,
      statement.due_date ?? "",
      c.charge_date,
      c.patient_name,
      c.employee_number,
      c.invoice_number,
      c.description,
      round2(c.amount).toFixed(2),
    ]
      .map(csvCell)
      .join(","),
  );
  const total = round2(charges.reduce((sum, c) => sum + c.amount, 0));
  const paid = round2(statement.paid_amount ?? 0);
  const footer = [
    ["", "", "", "", "", "", "", "", "", "", "TOTAL CHARGED", total.toFixed(2)],
    ["", "", "", "", "", "", "", "", "", "", "PAID SO FAR", paid.toFixed(2)],
    [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "STILL OWED",
      round2(total - paid).toFixed(2),
    ],
  ].map((r) => r.map(csvCell).join(","));
  return [header.map(csvCell).join(","), ...rows, ...footer].join("\n");
}
