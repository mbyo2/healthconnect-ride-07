import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  allocateClaimAmounts,
  claimCeiling,
  claimOutstanding,
  allowedTransitions,
  buildNhimaExportCsv,
  diagnosisSourceLabel,
  formatKwacha,
} from "@/lib/nhimaClaims";

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");
const MIGRATION = "supabase/migrations/20261202_nhima_claims_path.sql";
const AUTOPULL_MIGRATION = "supabase/migrations/20261203_nhima_diagnosis_autopull.sql";

describe("NHIMA claims · allocation reconciles exactly to the insurer split", () => {
  it("splits evenly divisible amounts pro-rata", () => {
    expect(allocateClaimAmounts([150, 100, 250], 500, 500)).toEqual([150, 100, 250]);
    expect(allocateClaimAmounts([150, 100, 250], 500, 400)).toEqual([120, 80, 200]);
  });

  it("absorbs rounding in the last line so the sum is exact to the cent", () => {
    const lines = allocateClaimAmounts([33.33, 33.33, 33.34], 100, 100);
    expect(lines.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 2);
    expect(lines[2]).toBe(33.34);
    const awkward = allocateClaimAmounts([10.01, 10.01, 10.01], 30.03, 27.03);
    expect(Math.round(awkward.reduce((a, b) => a + b, 0) * 100)).toBe(2703);
  });

  it("handles a single line and zero cases", () => {
    expect(allocateClaimAmounts([420.5], 420.5, 420.5)).toEqual([420.5]);
    expect(allocateClaimAmounts([], 100, 100)).toEqual([]);
    expect(allocateClaimAmounts([100, 100], 200, 0)).toEqual([0, 0]);
    expect(allocateClaimAmounts([100, 100], 0, 50)).toEqual([0, 0]);
  });

  it("mirrors the SQL allocation in prepare_insurance_claim", () => {
    const sql = readSrc(MIGRATION);
    expect(sql).toContain("v_bill.insurer_portion - v_running");
    expect(sql).toContain("v_line_total / v_bill.total_amount * v_bill.insurer_portion");
  });
});

describe("NHIMA claims · outstanding and lifecycle", () => {
  it("computes the ceiling from the approved amount when set", () => {
    expect(claimCeiling({ status: "acknowledged", claim_amount: 900, approved_amount: 750 })).toBe(750);
    expect(claimCeiling({ status: "submitted", claim_amount: 900 })).toBe(900);
  });

  it("tracks outstanding across partial remittances and never goes negative", () => {
    const claim = { status: "acknowledged", claim_amount: 1000, paid_amount: 0 };
    expect(claimOutstanding(claim)).toBe(1000);
    expect(claimOutstanding({ ...claim, paid_amount: 400 })).toBe(600);
    expect(claimOutstanding({ ...claim, paid_amount: 1000 })).toBe(0);
    expect(claimOutstanding({ ...claim, paid_amount: 1200 })).toBe(0);
  });

  it("only allows the transitions the RPC enforces", () => {
    expect(allowedTransitions("draft")).toEqual(["submitted"]);
    expect(allowedTransitions("submitted")).toEqual(["acknowledged", "rejected"]);
    expect(allowedTransitions("acknowledged")).toEqual(["rejected"]);
    // Payment states are remittance-driven, never manual.
    expect(allowedTransitions("partially_paid")).toEqual([]);
    expect(allowedTransitions("paid")).toEqual([]);
    expect(allowedTransitions("rejected")).toEqual([]);
  });
});

describe("NHIMA claims · export file", () => {
  const claim = {
    claim_number: "CLM-20261202-ABC123",
    patient_name: "Mary Phiri",
    member_number: "NHM-1001",
    policy_number: "NHM-1001",
    service_date: "2026-12-01",
    diagnosis_codes: ["J06.9"],
    status: "submitted",
  };
  const lines = [
    { service_code: "CONSULT", description: "General Consultation", quantity: 1, unit_price: 150, claimed_amount: 150, diagnosis_code: "J06.9" },
    { service_code: "LAB-FBC", description: "Full Blood Count", quantity: 2, unit_price: 100, claimed_amount: 200, diagnosis_code: null },
  ];

  it("builds a claim-form-shaped CSV whose total matches the lines", () => {
    const csv = buildNhimaExportCsv(claim, lines, { name: "QA Hospital", facilityCode: "LIC-1" });
    const rows = csv.split("\n");
    expect(rows[0]).toContain("NHIMA Member Number");
    expect(rows[0]).toContain("Diagnosis Code (ICD-10)");
    expect(rows).toHaveLength(4); // header + 2 lines + total
    expect(rows[1]).toContain("CLM-20261202-ABC123");
    expect(rows[1]).toContain("Mary Phiri");
    expect(rows[3]).toContain("TOTAL CLAIMED");
    expect(rows[3]).toContain("350.00");
  });

  it("quotes cells that contain commas", () => {
    const csv = buildNhimaExportCsv(
      { ...claim, patient_name: "Phiri, Mary" },
      lines,
      { name: "QA, Hospital", facilityCode: null },
    );
    expect(csv).toContain('"Phiri, Mary"');
    expect(csv).toContain('"QA, Hospital"');
  });

  it("formats kwacha for the inbox cards", () => {
    expect(formatKwacha(1234.5)).toBe("K1,234.50");
    expect(formatKwacha(0)).toBe("K0.00");
  });
});

describe("NHIMA claims · diagnosis auto-pull (recorded text, never invented codes)", () => {
  const claim = {
    claim_number: "CLM-20261203-DEF456",
    patient_name: "John Banda",
    member_number: "NHM-2002",
    policy_number: "NHM-2002",
    service_date: "2026-12-02",
    diagnosis_codes: ["J06.9"],
    status: "draft",
  };
  const lines = [
    { service_code: "CONSULT", description: "General Consultation", quantity: 1, unit_price: 150, claimed_amount: 150, diagnosis_code: "J06.9" },
  ];

  it("labels where the recorded diagnosis came from", () => {
    expect(diagnosisSourceLabel("admission")).toBe("From the admission record");
    expect(diagnosisSourceLabel("problem list")).toBe("From the patient's problem list");
    expect(diagnosisSourceLabel("admission + problem list")).toBe(
      "From the admission record and problem list",
    );
    expect(diagnosisSourceLabel("staff entry")).toBe("Entered by the billing team");
    expect(diagnosisSourceLabel(null)).toBe("From the visit record");
    expect(diagnosisSourceLabel(undefined)).toBe("From the visit record");
  });

  it("carries the recorded diagnosis text into the export file, apart from the ICD-10 column", () => {
    const csv = buildNhimaExportCsv(
      { ...claim, diagnosis_text: "Community-acquired pneumonia", diagnosis_source: "admission" },
      lines,
      { name: "QA Hospital", facilityCode: "LIC-1" },
    );
    const rows = csv.split("\n");
    expect(rows[0]).toContain("Diagnosis (as recorded at the visit)");
    expect(rows[1]).toContain("Community-acquired pneumonia");
    // The coded column still carries only the code.
    expect(rows[1]).toContain("J06.9");
  });

  it("leaves the recorded-diagnosis cell empty when nothing was recorded", () => {
    const csv = buildNhimaExportCsv(claim, lines, { name: "QA Hospital", facilityCode: null });
    const rows = csv.split("\n");
    expect(rows[1].endsWith(",")).toBe(true);
  });
});

describe("NHIMA claims · diagnosis auto-pull migration guards", () => {
  const sql = readSrc(AUTOPULL_MIGRATION);

  it("pulls free text from the admission linked to the bill and the active problem list", () => {
    expect(sql).toContain("hospital_admissions");
    expect(sql).toContain("v_bill.admission_id");
    expect(sql).toContain("patient_conditions");
    expect(sql).toContain("'active', 'chronic'");
    expect(sql).toContain("diagnosis_text");
    expect(sql).toContain("diagnosis_source");
  });

  it("never overwrites a diagnosis the billing team already put on the claim", () => {
    expect(sql).toContain("v_claim.diagnosis_text IS NULL");
  });

  it("does not fabricate ICD-10 codes from free text", () => {
    expect(sql).toContain("NOT invent ICD-10 codes");
    // No text-to-code mapping machinery of any kind.
    expect(sql).not.toMatch(/icd10_lookup|diagnosis_code_map|code_for_diagnosis/i);
  });

  it("keeps the pull helper internal and ships the staff override as a guarded RPC", () => {
    expect(sql).toContain("REVOKE EXECUTE ON FUNCTION public.claim_diagnosis_from_record(uuid) FROM authenticated");
    expect(sql).toContain("FUNCTION public.set_claim_diagnosis_text");
    expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.set_claim_diagnosis_text(uuid, text) TO authenticated");
    expect(sql).not.toMatch(/GRANT[^;]*TO public/i);
  });

  it("is additive — it replaces prepare with the same signature and never edits the 20261202 file contract", () => {
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.prepare_insurance_claim");
    expect(sql).toContain("p_claim_id uuid DEFAULT NULL");
    expect(sql).toContain("claim_diagnosis_from_record(v_bill.id)");
  });
});

describe("NHIMA claims · migration guards (the money-path contract)", () => {
  const sql = readSrc(MIGRATION);

  it("makes a bill charge claimable on at most one active claim", () => {
    expect(sql).toContain("uq_claim_lines_active_bill_line");
    expect(sql).toContain("WHERE line_status = 'active'");
  });

  it("grants the new tables to authenticated only — never TO public", () => {
    expect(sql).toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.insurance_claim_lines TO authenticated");
    expect(sql).toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.claim_remittances TO authenticated");
    expect(sql).toContain("GRANT SELECT ON public.claim_status_events TO authenticated");
    expect(sql).not.toMatch(/GRANT[^;]*TO public/i);
  });

  it("scopes RLS through the SECURITY DEFINER staff helpers, not inline cross-table EXISTS", () => {
    const policies = sql.match(/CREATE POLICY[^;]+;/g) ?? [];
    expect(policies.length).toBeGreaterThanOrEqual(3);
    for (const policy of policies) {
      expect(policy).toContain("is_institution_staff");
      expect(policy).not.toMatch(/EXISTS\s*\(\s*SELECT/i);
    }
  });

  it("ships the four lifecycle RPCs as SECURITY DEFINER with actor checks", () => {
    for (const fn of [
      "prepare_insurance_claim",
      "set_claim_diagnosis_codes",
      "transition_insurance_claim",
      "record_claim_remittance",
    ]) {
      expect(sql).toContain(`FUNCTION public.${fn}`);
    }
    expect(sql.match(/SECURITY DEFINER/g)?.length).toBeGreaterThanOrEqual(4);
    expect(sql).toContain("auth.uid()");
    expect(sql).toContain("REVOKE EXECUTE ON FUNCTION public.prepare_insurance_claim");
  });

  it("refuses double-claims and over-payments in plain language", () => {
    expect(sql).toContain("a charge can only be claimed once");
    expect(sql).toContain("still outstanding on this claim");
    expect(sql).toContain("Add at least one diagnosis code (ICD-10)");
  });

  it("releases the lines when a claim is rejected so a corrected claim can be prepared", () => {
    expect(sql).toContain("line_status = 'released'");
  });
});
