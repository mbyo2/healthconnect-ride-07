import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  allocatePaymentsFifo,
  availableCredit,
  buildStatementCsv,
  computeAgeing,
  daysBetween,
  statementOutstanding,
  statementPreviewOutstanding,
  validateCorporateAccountInput,
  validateStatementPaymentInput,
  wouldExceedCreditLimit,
  STATEMENT_STATUS_LABELS,
} from "@/lib/corporateCredit";

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");

/**
 * Corporate credit accounts (migration 20261204): the client mirror of
 * the server money rules. The rules that matter most — a charge only
 * for an authorised employee, the credit limit enforced on exposure,
 * exact statement reconciliation, FIFO ageing — are pinned here and in
 * the migration source guards below.
 */

const TODAY = "2026-12-02";

describe("Corporate ageing · FIFO payment allocation", () => {
  const charges = [
    { id: "c-new", amount: 1000, charge_date: "2026-12-01", created_at: "2026-12-01T08:00:00Z" },
    { id: "c-mid", amount: 500, charge_date: "2026-10-18", created_at: "2026-10-18T08:00:00Z" },
    { id: "c-old", amount: 300, charge_date: "2026-09-18", created_at: "2026-09-18T08:00:00Z" },
  ];

  it("buckets unpaid charges by days since the charge date", () => {
    const ageing = computeAgeing(charges, 0, TODAY);
    expect(ageing.current).toBe(1000); // 1 day old
    expect(ageing.days_31_60).toBe(500); // 45 days old
    expect(ageing.days_61_90).toBe(300); // 75 days old
    expect(ageing.days_90_plus).toBe(0);
    expect(ageing.total_outstanding).toBe(1800);
  });

  it("allocates payments to the OLDEST charges first", () => {
    const alloc = allocatePaymentsFifo(charges, 1200);
    const byId = Object.fromEntries(alloc.map((a) => [a.charge.id, a]));
    expect(byId["c-old"].paidAlloc).toBe(300);
    expect(byId["c-mid"].paidAlloc).toBe(500);
    expect(byId["c-new"].paidAlloc).toBe(400);
    expect(byId["c-new"].owed).toBe(600);
  });

  it("ageing after a part payment only ages what is still owed", () => {
    const ageing = computeAgeing(charges, 1200, TODAY);
    expect(ageing.current).toBe(600);
    expect(ageing.days_31_60).toBe(0);
    expect(ageing.days_61_90).toBe(0);
    expect(ageing.total_outstanding).toBe(600);
  });

  it("bucket boundaries: 30 is current, 31 tips into 31-60, 90 stays 61-90, 91 is 90+", () => {
    const mk = (date: string) => [{ amount: 100, charge_date: date }];
    expect(computeAgeing(mk("2026-11-02"), 0, TODAY).current).toBe(100); // exactly 30
    expect(computeAgeing(mk("2026-11-01"), 0, TODAY).days_31_60).toBe(100); // 31
    expect(computeAgeing(mk("2026-09-03"), 0, TODAY).days_61_90).toBe(100); // 90
    expect(computeAgeing(mk("2026-09-02"), 0, TODAY).days_90_plus).toBe(100); // 91
  });

  it("daysBetween counts whole days", () => {
    expect(daysBetween("2026-12-01", "2026-12-02")).toBe(1);
    expect(daysBetween("2026-10-18", "2026-12-02")).toBe(45);
  });
});

describe("Corporate statements · outstanding + payment validation", () => {
  const statement = { status: "issued", total_amount: 1200, paid_amount: 200 };

  it("statementOutstanding is total minus paid, never negative", () => {
    expect(statementOutstanding(statement)).toBe(1000);
    expect(statementOutstanding({ status: "paid", total_amount: 500, paid_amount: 700 })).toBe(0);
  });

  it("preview subtracts the amount being typed", () => {
    expect(statementPreviewOutstanding(statement, "400")).toBe(600);
    expect(statementPreviewOutstanding(statement, "")).toBe(1000);
    expect(statementPreviewOutstanding(statement, "5000")).toBe(0);
  });

  it("validation mirrors the RPC: amount required, reference required", () => {
    expect(validateStatementPaymentInput({ amount: "", reference: "R1" })).toMatch(/amount/);
    expect(validateStatementPaymentInput({ amount: "0", reference: "R1" })).toMatch(/amount/);
    expect(validateStatementPaymentInput({ amount: "100", reference: "  " })).toMatch(/reference/);
    expect(validateStatementPaymentInput({ amount: "100", reference: "R1" })).toBeNull();
  });
});

describe("Corporate credit limit · exposure rule", () => {
  it("a posting may reach the limit but never pass it", () => {
    expect(wouldExceedCreditLimit(5000, 3800, 1200)).toBe(false); // exactly at limit
    expect(wouldExceedCreditLimit(5000, 3800, 1200.01)).toBe(true);
    expect(wouldExceedCreditLimit(5000, 5000, 1)).toBe(true);
  });

  it("available credit is limit minus outstanding", () => {
    expect(availableCredit(5000, 1200)).toBe(3800);
  });
});

describe("Corporate statement CSV · itemised and reconciling", () => {
  it("one row per charge and totals that match the statement", () => {
    const csv = buildStatementCsv(
      { company_name: "QA Mining Ltd" },
      {
        statement_number: "STMT-20261202-ABC123",
        period_start: "2026-12-01",
        period_end: "2026-12-31",
        due_date: "2027-01-30",
        total_amount: 1200,
        paid_amount: 500,
      },
      [
        {
          charge_date: "2026-12-02",
          patient_name: "QA WorkerOne",
          employee_number: "EMP-001",
          invoice_number: "QA-C1-A",
          description: "Bill QA-C1-A — General Consultation",
          amount: 1200,
        },
      ],
      "QA Corporate Hospital",
    );
    expect(csv).toContain("QA WorkerOne");
    expect(csv).toContain("EMP-001");
    expect(csv).toContain("1200.00");
    expect(csv).toContain("TOTAL CHARGED");
    expect(csv).toContain("STILL OWED");
    expect(csv).toContain("700.00");
  });
});

describe("Corporate migration · source guards", () => {
  const sql = readSrc("supabase/migrations/20261204_corporate_credit_accounts.sql");

  it("creates the six corporate tables and the bill columns", () => {
    for (const table of [
      "corporate_accounts",
      "corporate_account_members",
      "corporate_charges",
      "corporate_statements",
      "corporate_statement_payments",
      "corporate_account_events",
    ]) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
    }
    expect(sql).toContain("corporate_account_id");
    expect(sql).toContain("corporate_portion");
  });

  it("grants are scoped to authenticated — never TO public", () => {
    expect(sql).not.toMatch(/GRANT[^;]*TO\s+public/i);
    expect(sql).toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_accounts TO authenticated");
    // The audit trail is read-only for clients: writes happen in RPCs.
    expect(sql).toContain("GRANT SELECT ON public.corporate_account_events TO authenticated");
    expect(sql).not.toContain("INSERT, UPDATE, DELETE ON public.corporate_account_events");
    expect(sql).not.toContain("INSERT ON public.corporate_account_events");
  });

  it("RLS is enabled on every corporate table with staff policies", () => {
    for (const table of [
      "corporate_accounts",
      "corporate_account_members",
      "corporate_charges",
      "corporate_statements",
      "corporate_statement_payments",
      "corporate_account_events",
    ]) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }
    expect(sql).toContain("is_institution_staff(institution_id, auth.uid())");
  });

  it("every RPC is SECURITY DEFINER with the actor from auth.uid()", () => {
    for (const fn of [
      "create_corporate_account",
      "update_corporate_account",
      "set_corporate_account_status",
      "add_corporate_member",
      "set_corporate_member_active",
      "post_bill_to_corporate_account",
      "generate_corporate_statement",
      "issue_corporate_statement",
      "record_corporate_statement_payment",
      "corporate_account_ageing",
      "corporate_accounts_overview",
    ]) {
      expect(sql).toContain(`FUNCTION public.${fn}(`);
      expect(sql).toContain(`GRANT EXECUTE ON FUNCTION public.${fn}(`);
    }
    expect(sql).toContain("v_actor uuid := auth.uid()");
  });

  it("the roster gate and credit-limit refusal are plain language with the available credit", () => {
    expect(sql).toContain("authorised list");
    expect(sql).toContain("of credit available");
    expect(sql).toContain("account is suspended");
  });

  it("a bill can be posted only once (unique charge per bill)", () => {
    expect(sql).toContain("uq_corporate_charges_bill");
    expect(sql).toContain("ON public.corporate_charges (hospital_billing_id)");
  });

  it("does not touch the NHIMA / insurer claim path", () => {
    expect(sql).not.toMatch(/ALTER TABLE public\.insurance_claims/);
    expect(sql).not.toMatch(/CREATE OR REPLACE FUNCTION public\.(prepare_insurance_claim|record_claim_remittance|transition_insurance_claim)/);
  });

  it("the follow-up fix never assigns the GENERATED balance column", () => {
    // Live hospital_billing.balance is GENERATED ALWAYS AS
    // (total_amount - paid_amount); assigning it failed every charge
    // with 428C9 in the first QA proof run.
    const fix = readSrc("supabase/migrations/20261205_corporate_charge_generated_balance_fix.sql");
    expect(fix).toContain("CREATE OR REPLACE FUNCTION public.post_bill_to_corporate_account(");
    expect(fix).not.toMatch(/SET[^;]*balance\s*=/);
    expect(fix).not.toContain("balance = round(");
  });
});

describe("Corporate account form · validation (fix round 2026-12-02)", () => {
  const ZERO_LIMIT_MESSAGE =
    "Enter the credit limit the company has agreed — it can't be zero.";

  it("opening an account refuses an empty credit limit in plain language", () => {
    expect(
      validateCorporateAccountInput(
        { company_name: "QA Mining Ltd", credit_limit: "", settlement_terms_days: "30" },
        "create",
      ),
    ).toBe(ZERO_LIMIT_MESSAGE);
  });

  it("opening an account refuses a zero or negative credit limit", () => {
    for (const credit_limit of ["0", "0.00", "-100"]) {
      expect(
        validateCorporateAccountInput(
          { company_name: "QA Mining Ltd", credit_limit, settlement_terms_days: "30" },
          "create",
        ),
      ).toBe(ZERO_LIMIT_MESSAGE);
    }
  });

  it("opening an account accepts a real limit and typed terms", () => {
    expect(
      validateCorporateAccountInput(
        { company_name: "QA Mining Ltd", credit_limit: "5000", settlement_terms_days: "30" },
        "create",
      ),
    ).toBeNull();
  });

  it("editing may deliberately freeze an account at zero, but never blank", () => {
    expect(
      validateCorporateAccountInput(
        { company_name: "QA Mining Ltd", credit_limit: "0", settlement_terms_days: "30" },
        "edit",
      ),
    ).toBeNull();
    expect(
      validateCorporateAccountInput(
        { company_name: "QA Mining Ltd", credit_limit: "", settlement_terms_days: "30" },
        "edit",
      ),
    ).not.toBeNull();
  });

  it("settlement terms must be typed — never silently assumed", () => {
    expect(
      validateCorporateAccountInput(
        { company_name: "QA Mining Ltd", credit_limit: "5000", settlement_terms_days: "" },
        "create",
      ),
    ).toMatch(/settlement terms/);
  });

  it("a company name is required in both modes", () => {
    for (const mode of ["create", "edit"] as const) {
      expect(
        validateCorporateAccountInput(
          { company_name: "  ", credit_limit: "5000", settlement_terms_days: "30" },
          mode,
        ),
      ).toBe("Enter the company name.");
    }
  });
});

describe("Corporate statement status labels (fix round 2026-12-02)", () => {
  it("open reads Open and partially_paid reads Partially paid", () => {
    expect(STATEMENT_STATUS_LABELS.open).toBe("Open");
    expect(STATEMENT_STATUS_LABELS.partially_paid).toBe("Partially paid");
    expect(STATEMENT_STATUS_LABELS.issued).toBe("Issued");
    expect(STATEMENT_STATUS_LABELS.paid).toBe("Paid");
  });

  it("the retired wordings are gone", () => {
    const labels = Object.values(STATEMENT_STATUS_LABELS);
    expect(labels).not.toContain("Being prepared");
    expect(labels).not.toContain("Partly paid");
  });
});

describe("Corporate panel · fix round guards (2026-12-02)", () => {
  const panel = readSrc("src/components/billing/CorporateAccountsPanel.tsx");

  it("no value-like numeric placeholders on the money/terms fields", () => {
    expect(panel).not.toContain('placeholder="5000"');
    expect(panel).not.toContain('placeholder="30"');
    // Help text carries the guidance instead of a fake pre-filled value.
    expect(panel).toContain("Type the limit the company has agreed");
  });

  it("the account form validates inline before submit", () => {
    expect(panel).toContain("validateCorporateAccountInput");
    expect(panel).toContain("accountFormError");
    expect(panel).toContain('role="alert"');
  });

  it("the roster search always answers — no-match and too-short states", () => {
    expect(panel).toContain("No patients at this facility match");
    expect(panel).toContain("must first be registered with this facility");
    expect(panel).toContain("Type at least 2 characters");
    expect(panel).toContain("patientSearchNote");
  });

  it("mutations re-sync the open account's header figures in-session", () => {
    expect(panel).toContain("refreshSelectedAccount");
    expect(panel).toContain("refreshSelectedAccount(freshAccounts)");
  });

  it("the dialog terms stat renders the number and 'days' as one string", () => {
    expect(panel).toContain("${selected.settlement_terms_days} days");
  });
});

describe("Corporate panel · mounted where billing staff work", () => {
  it("is mounted in the Institution Dashboard Revenue Cycle tab", () => {
    const dashboard = readSrc("src/pages/InstitutionDashboard.tsx");
    expect(dashboard).toContain("CorporateAccountsPanel");
  });

  it("has its own tab in the billing staff workflow", () => {
    const workflow = readSrc("src/components/workflows/BillingStaffWorkflow.tsx");
    expect(workflow).toContain('value="corporate"');
    expect(workflow).toContain("CorporateAccountsPanel");
  });

  it("is mounted on the HMS Billing surface billing staff are routed to", () => {
    // billing_staff land on /staff-dashboard (ROLE_META), whose billing
    // quick actions all open /hospital-management?tab=billing; the
    // BillingStaffWorkflow console renders only on /home, which
    // redirects non-patient roles away — so the HMS Billing tab is the
    // mount a billing_staff user can actually reach.
    const hms = readSrc("src/pages/HospitalManagement.tsx");
    expect(hms).toContain("CorporateAccountsPanel");
    expect(hms).toContain("HospitalBilling");
    const roleConfig = readSrc("src/config/roleConfig.ts");
    expect(roleConfig).toContain("[USER_ROLES.BILLING_STAFF]");
    expect(roleConfig).toContain("landingPage: '/staff-dashboard'");
    const staffDashboard = readSrc("src/pages/StaffDashboard.tsx");
    expect(staffDashboard).toContain("/hospital-management?tab=billing");
  });

  it("panel copy names the guardrails (authorised list, credit limit, statement)", () => {
    const panel = readSrc("src/components/billing/CorporateAccountsPanel.tsx");
    expect(panel).toContain("authorised list");
    expect(panel).toContain("credit limit");
    expect(panel).toContain("statement");
    expect(panel).toContain("post_bill_to_corporate_account");
    expect(panel).toContain("record_corporate_statement_payment");
  });
});
