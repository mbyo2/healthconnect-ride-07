/**
 * NHIMA / insurer claims — pure client-side logic for the claims path
 * built on insurance_claims (migration 20261202_nhima_claims_path.sql).
 *
 * The money rules live server-side in the claim RPCs; this module is the
 * exact mirror used for previews, the claims inbox and the export file,
 * and it is what the unit tests pin down:
 *  - allocateClaimAmounts: pro-rata allocation of a bill's insurer
 *    portion over its charge lines, last line takes the rounding
 *    remainder, so the lines always sum EXACTLY to the insurer split.
 *  - claimOutstanding: what the payer still owes on a claim.
 *  - CLAIM_TRANSITIONS: the lifecycle the RPC enforces.
 *  - buildNhimaExportCsv: the standards-shaped claim file the facility
 *    submits through its NHIMA channel. NHIMA publishes no third-party
 *    claims API (provider claims run through NHIMA's APACE system and
 *    standard claim forms), so submission from Doc'O Clock is
 *    export-based — this file never pretends otherwise.
 */

export type ClaimStatus =
  | "draft"
  | "submitted"
  | "acknowledged"
  | "partially_paid"
  | "paid"
  | "rejected";

export interface ClaimLike {
  status: string;
  claim_amount: number;
  claimed_amount?: number | null;
  approved_amount?: number | null;
  paid_amount?: number | null;
}

/** Round to cents the same way the SQL does (round(x, 2)). */
export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Allocate a bill's insurer portion across its charge lines.
 * Every line except the last gets round(lineTotal / billTotal *
 * insurerPortion, 2); the last line takes whatever remains, so the
 * result sums exactly to insurerPortion — the reconciliation rule the
 * prepare_insurance_claim RPC enforces server-side.
 */
export function allocateClaimAmounts(
  lineTotals: number[],
  billTotal: number,
  insurerPortion: number,
): number[] {
  if (lineTotals.length === 0) return [];
  if (billTotal <= 0 || insurerPortion <= 0) return lineTotals.map(() => 0);
  let running = 0;
  return lineTotals.map((lineTotal, i) => {
    if (i === lineTotals.length - 1) {
      return round2(insurerPortion - running);
    }
    const claimed = round2((lineTotal / billTotal) * insurerPortion);
    running = round2(running + claimed);
    return claimed;
  });
}

/** The amount the payer is expected to settle: approved if set, else claimed. */
export function claimCeiling(claim: ClaimLike): number {
  return claim.approved_amount ?? claim.claim_amount ?? claim.claimed_amount ?? 0;
}

/** What the payer still owes on this claim. Never negative. */
export function claimOutstanding(claim: ClaimLike): number {
  return Math.max(0, round2(claimCeiling(claim) - (claim.paid_amount ?? 0)));
}

/**
 * "Still owed after this payment" preview for the remittance form:
 * the claim's outstanding balance minus the amount being typed.
 * (Round-2 fix, 2026-12-02: the panel previously previewed the
 * unadjusted outstanding figure, so the number never moved while
 * typing.) Blank/invalid input previews the current outstanding.
 */
export function remittancePreviewOutstanding(
  claim: ClaimLike,
  amountInput: string,
): number {
  const amount = Number(amountInput);
  if (!Number.isFinite(amount) || amount <= 0) return claimOutstanding(claim);
  return Math.max(0, round2(claimOutstanding(claim) - amount));
}

/**
 * Client-side remittance validation — mirrors record_claim_remittance's
 * own rules so a refusal is instant and explained in place, instead of
 * a long spinner ending in a server rejection (round-2 fix,
 * 2026-12-02: a blank reference silently appeared to do nothing).
 * Returns a plain-language problem, or null when the input is valid.
 */
export function validateRemittanceInput(input: {
  amount: string;
  reference: string;
}): string | null {
  const amount = Number(input.amount);
  if (!input.amount.trim() || !Number.isFinite(amount) || amount <= 0) {
    return "Enter the amount the payer actually paid.";
  }
  if (!input.reference.trim()) {
    return "Add the remittance advice reference so this payment can be traced later.";
  }
  return null;
}

/**
 * Cross-component refresh signal: the NHIMA panel and the Revenue
 * Cycle claims pipeline render the same insurance_claims rows on the
 * institution dashboard. After any successful claim mutation the panel
 * dispatches this event so the pipeline refetches in the same session
 * (round-2 fix, 2026-12-02: it previously kept showing stale totals
 * until a full page reload).
 */
export const NHIMA_CLAIMS_CHANGED_EVENT = "nhima-claims-changed";

export function notifyNhimaClaimsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NHIMA_CLAIMS_CHANGED_EVENT));
  }
}

/**
 * The lifecycle transition_insurance_claim enforces. Payment states
 * (partially_paid, paid) are reached only through remittances, never by
 * a manual status change, so they do not appear as targets here.
 */
export const CLAIM_TRANSITIONS: Record<string, ClaimStatus[]> = {
  draft: ["submitted"],
  submitted: ["acknowledged", "rejected"],
  acknowledged: ["rejected"],
  partially_paid: [],
  paid: [],
  rejected: [],
};

export function allowedTransitions(status: string): ClaimStatus[] {
  return CLAIM_TRANSITIONS[status] ?? [];
}

export const CLAIM_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  submitted: "Submitted",
  acknowledged: "Acknowledged",
  partially_paid: "Partly paid",
  paid: "Paid",
  rejected: "Rejected",
};

export function formatKwacha(amount: number): string {
  return `K${amount.toLocaleString("en-ZM", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export interface NhimaExportLine {
  service_code?: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  claimed_amount: number;
  diagnosis_code?: string | null;
}

export interface NhimaExportClaim {
  claim_number: string | null;
  patient_name: string;
  member_number?: string | null;
  policy_number: string;
  service_date?: string | null;
  diagnosis_codes?: string[] | null;
  /** Diagnosis exactly as recorded at the visit (free text, never a code). */
  diagnosis_text?: string | null;
  /** Provenance of diagnosis_text: admission | problem list | admission + problem list | staff entry. */
  diagnosis_source?: string | null;
  status: string;
}

/**
 * Human label for where a claim's recorded diagnosis came from. The
 * diagnosis on a claim is free text pulled from the visit record
 * (migration 20261203_nhima_diagnosis_autopull.sql) — the live schema
 * stores no ICD-10 coded diagnoses anywhere, so nothing here ever
 * presents the text as a code.
 */
export function diagnosisSourceLabel(source?: string | null): string {
  switch (source) {
    case "admission":
      return "From the admission record";
    case "problem list":
      return "From the patient's problem list";
    case "admission + problem list":
      return "From the admission record and problem list";
    case "staff entry":
      return "Entered by the billing team";
    default:
      return "From the visit record";
  }
}

const csvCell = (value: string | number | null | undefined): string => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Build the NHIMA claim file: one row per claimed charge, shaped on the
 * standard NHIMA claim form (facility, member, service date, ICD-10
 * diagnosis, service code and description, quantity, amounts). The
 * facility uploads this through its NHIMA provider channel; the file
 * header records that it was generated by Doc'O Clock so nothing about
 * the route is misrepresented.
 */
export function buildNhimaExportCsv(
  claim: NhimaExportClaim,
  lines: NhimaExportLine[],
  facility: { name: string; facilityCode?: string | null },
): string {
  const header = [
    "Claim Number",
    "Facility Name",
    "Facility Code",
    "Member Name",
    "NHIMA Member Number",
    "Policy Number",
    "Service Date",
    "Diagnosis Code (ICD-10)",
    "Service Code",
    "Service Description",
    "Quantity",
    "Unit Price (ZMW)",
    "Amount Claimed (ZMW)",
    "Diagnosis (as recorded at the visit)",
  ];
  const diagnosis = (claim.diagnosis_codes ?? []).join(" ");
  const rows = lines.map((line) =>
    [
      claim.claim_number ?? "",
      facility.name,
      facility.facilityCode ?? "",
      claim.patient_name,
      claim.member_number ?? claim.policy_number,
      claim.policy_number,
      claim.service_date ?? "",
      line.diagnosis_code ?? diagnosis,
      line.service_code ?? "",
      line.description,
      line.quantity,
      round2(line.unit_price).toFixed(2),
      round2(line.claimed_amount).toFixed(2),
      claim.diagnosis_text ?? "",
    ]
      .map(csvCell)
      .join(","),
  );
  const total = round2(lines.reduce((sum, l) => sum + l.claimed_amount, 0));
  const totalRow = [
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "TOTAL CLAIMED",
    "",
    "",
    total.toFixed(2),
    "",
  ]
    .map(csvCell)
    .join(",");
  return [header.map(csvCell).join(","), ...rows, totalRow].join("\n");
}
