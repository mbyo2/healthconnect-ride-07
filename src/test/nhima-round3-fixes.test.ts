import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { archetypeToCharter, getFacilityArchetype } from "@/config/facilityProfiles";
import { getTabRule, isTabAccessible, isTabLockedOut } from "@/config/moduleTabMapping";
import { mergeEffectiveModules, resolveModuleTypeInput, type CharterModule } from "@/services/institutionModules";
import {
  TPA_CLAIM_INSERT_COLUMNS,
  buildTpaClaimInsert,
  insurerSearchOrFilter,
  mapDiagnosisInput,
  sanitizeInsurerTerm,
} from "@/lib/tpaClaims";
import { friendlyErrorMessage } from "@/utils/friendly-error";

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");

/**
 * Round-3 regression guards (rendered retest 2026-12-02, 13:43–13:57):
 *  1. The Institution Dashboard "Revenue Cycle & Insurance" tab
 *     rendered DISABLED ("not enabled for this facility") although
 *     billing is live for the facility — the tab gate read an
 *     unresolved (empty) module state as a lockout, and the dashboard
 *     and Settings resolved modules through divergent private chains.
 *  2. The Insurance TPA "From Invoice" create-claim insert named
 *     phantom columns (diagnosis_code / pre_auth_number /
 *     admission_date / discharge_date) — PostgREST rejected every
 *     submission (PGRST204, proven live) and the failure was silent;
 *     the insurer search matched name only, so "NHIMA" found nothing.
 *  3. $ icons sat on ZMW values across the billing/insurance surfaces.
 */

describe("Blocker 1 · effective modules — one source of truth", () => {
  it("hospital-type institution: archetype charter carries billing as live", () => {
    const charter = archetypeToCharter("hospital");
    const billing = charter.find((m) => m.module_key === "billing");
    expect(billing?.status).toBe("live");
  });

  it("hospital charter + no overrides → RCM tab accessible", () => {
    const charter: CharterModule[] = archetypeToCharter("hospital").map((m) => ({
      module_key: m.module_key,
      module_name: m.module_name,
      description: m.description,
      status: m.status,
      display_order: m.display_order,
    }));
    const modules = mergeEffectiveModules(charter, []);
    const rule = getTabRule("rcm");
    expect(rule).toBeDefined();
    expect(isTabAccessible(rule!, modules)).toBe(true);
    const billing = modules.find((m) => m.module_key === "billing");
    expect(billing?.effective).toBe("live");
  });

  it("type input falls back to the coarse type when type_code is NULL (QA hospital shape)", () => {
    expect(resolveModuleTypeInput({ type_code: null, type: "hospital" })).toBe("hospital");
    expect(resolveModuleTypeInput({ type_code: "  ", type: "hospital" })).toBe("hospital");
    expect(resolveModuleTypeInput({ type_code: "teaching_hospital", type: "hospital" })).toBe("teaching_hospital");
    expect(resolveModuleTypeInput(null)).toBeNull();
    // …and the fallback input resolves the hospital charter, not clinic
    expect(getFacilityArchetype("hospital")).toBe("general_hospital");
    const charter = archetypeToCharter(resolveModuleTypeInput({ type_code: null, type: "hospital" }));
    expect(charter.find((m) => m.module_key === "billing")?.status).toBe("live");
  });

  it("a tab is only PRESENTED locked after resolution completes", () => {
    expect(isTabLockedOut(false, false)).toBe(false); // still loading → never locked
    expect(isTabLockedOut(false, true)).toBe(false);
    expect(isTabLockedOut(true, false)).toBe(true); // resolved + not accessible → locked
    expect(isTabLockedOut(true, true)).toBe(false);
  });

  it("dashboard and Settings both consume the shared hook, not private chains", () => {
    const dashboard = readSrc("src/pages/InstitutionDashboard.tsx");
    const settings = readSrc("src/pages/InstitutionSettings.tsx");
    expect(dashboard).toContain("useEffectiveInstitutionModules");
    expect(settings).toContain("useEffectiveInstitutionModules");
    // Neither surface may run its own getEffectiveInstitutionModules chain anymore
    expect(dashboard).not.toContain("getEffectiveInstitutionModules(");
    expect(settings).not.toContain("getEffectiveInstitutionModules(");
    expect(dashboard).not.toContain("getInstitutionSubscriptionGate(");
  });

  it("dashboard renders a loading tab state while modules resolve", () => {
    const dashboard = readSrc("src/pages/InstitutionDashboard.tsx");
    expect(dashboard).toContain("isTabLockedOut(modulesResolved, accessible)");
    expect(dashboard).toContain("Loading your facility's modules…");
  });
});

describe("Blocker 2 · TPA create-claim payload matches the live schema", () => {
  /** insurance_claims columns, live-verified 2026-12-02 (incl. the
   *  form-columns migration 20261202_insurance_claims_form_columns). */
  const LIVE_COLUMNS = new Set([
    "id", "institution_id", "invoice_id", "patient_id", "patient_name",
    "insurance_provider", "policy_number", "claim_amount", "approved_amount",
    "status", "submitted_at", "processed_at", "rejection_reason", "documents",
    "created_by", "created_at", "updated_at", "hospital_billing_id",
    "claim_number", "claim_type", "claimed_amount", "diagnosis_codes",
    "procedure_codes", "service_date", "notes", "payer_code", "member_number",
    "acknowledged_at", "paid_amount", "diagnosis_text", "diagnosis_source",
    "pre_auth_number", "admission_date", "discharge_date",
  ]);

  const form = {
    patient_name: "QA PatientTwo",
    insurance_provider: "NHIMA",
    policy_number: "NHM-QA-2002",
    claim_amount: "180",
    pre_auth_number: "",
    diagnosis: "E11.9",
    admission_date: "",
    discharge_date: "",
  };

  it("every payload key is a real insurance_claims column", () => {
    const payload = buildTpaClaimInsert({
      form,
      institutionId: "c2000000-0000-4000-8000-000000000001",
      createdBy: "c2000000-0000-4000-8000-000000000002",
      patientId: "c2000000-0000-4000-8000-000000000003",
      invoiceId: "c2000000-0000-4000-8000-000000000022",
      now: new Date("2026-12-02T12:00:00Z"),
    });
    for (const key of Object.keys(payload)) {
      expect(LIVE_COLUMNS.has(key), `payload key ${key} must exist live`).toBe(true);
    }
    for (const key of TPA_CLAIM_INSERT_COLUMNS) {
      expect(LIVE_COLUMNS.has(key), `declared column ${key} must exist live`).toBe(true);
    }
    // The phantom keys that killed every submission must never return
    expect(payload).not.toHaveProperty("diagnosis_code");
    expect(payload.claim_amount).toBe(180);
    expect(payload.status).toBe("draft");
    // Hospital bills link via hospital_billing_id; invoice_id FKs to
    // billing_invoices and must stay null for a hospital bill.
    expect(payload.hospital_billing_id).toBe("c2000000-0000-4000-8000-000000000022");
    expect(payload.invoice_id).toBeNull();
  });

  it("diagnosis mapping: a bare ICD-10 code codes the claim; prose never gets coded", () => {
    expect(mapDiagnosisInput("E11.9")).toEqual({ diagnosis_codes: ["E11.9"], diagnosis_text: "E11.9" });
    expect(mapDiagnosisInput("J18.9 - Pneumonia").diagnosis_codes).toEqual(["J18.9"]);
    expect(mapDiagnosisInput("Pneumonia, unspecified")).toEqual({
      diagnosis_codes: null,
      diagnosis_text: "Pneumonia, unspecified",
    });
    expect(mapDiagnosisInput("")).toEqual({ diagnosis_codes: null, diagnosis_text: null });
  });

  it("insurer search matches code as well as name (NHIMA case)", () => {
    const filter = insurerSearchOrFilter("NHIMA");
    expect(filter).toContain("name.ilike.%NHIMA%");
    expect(filter).toContain("code.ilike.%NHIMA%");
    expect(insurerSearchOrFilter("   ")).toBeNull();
    expect(sanitizeInsurerTerm("a,b(c)%")).toBe("a b c");
  });

  it("TPA dialog surfaces failures inline (never silent) and uses the payload builder", () => {
    const tpa = readSrc("src/components/hospital/InsuranceTPA.tsx");
    expect(tpa).toContain("buildTpaClaimInsert");
    expect(tpa).toContain("insurerSearchOrFilter");
    expect(tpa).toContain('role="alert"');
    expect(tpa).toContain("setSubmitError(message)");
    expect(tpa).not.toContain("diagnosis_code:");
  });

  it("schema-cache failures never leak raw PostgREST text (pinned contract: caller's plain fallback)", () => {
    const msg = friendlyErrorMessage(
      { code: "PGRST204", message: "Could not find the 'admission_date' column of 'insurance_claims' in the schema cache" },
      "Failed to create claim"
    );
    expect(msg).toBe("Failed to create claim");
    expect(msg).not.toContain("admission_date");
    expect(msg).not.toContain("PGRST204");
  });

  it("EntitySelect ignores stale (out-of-order) search responses", () => {
    const src = readSrc("src/components/ui/EntitySelect.tsx");
    expect(src).toContain("searchSeqRef");
  });
});

describe("Blocker 3 · no $ icons on ZMW billing/insurance values", () => {
  const files = [
    "src/components/hospital/HospitalBilling.tsx",
    "src/components/hospital/InsuranceTPA.tsx",
    "src/components/billing/InsuranceClaimWorkflow.tsx",
    "src/components/hospital/HMSDashboard.tsx",
    "src/components/billing/DoctorFractions.tsx",
    "src/components/workflows/BillingStaffWorkflow.tsx",
    "src/components/rcm/AdvancedRevenueCycle.tsx",
  ];
  for (const f of files) {
    it(`${f} renders no DollarSign icon`, () => {
      expect(readSrc(f)).not.toContain("DollarSign");
    });
  }
  it("the swept surfaces use Banknote for money cards", () => {
    expect(readSrc("src/components/hospital/HospitalBilling.tsx")).toContain("Banknote");
    expect(readSrc("src/components/hospital/InsuranceTPA.tsx")).toContain("Banknote");
    expect(readSrc("src/components/rcm/AdvancedRevenueCycle.tsx")).toContain('"Total Billed (ZMW)"');
  });
});
