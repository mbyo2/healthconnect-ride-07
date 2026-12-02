/**
 * tpaClaims — pure helpers for the manual Insurance TPA claim form
 * (src/components/hospital/InsuranceTPA.tsx).
 *
 * Round-3 diagnosis (2026-12-02): the form's insert named four columns
 * that do not exist on insurance_claims (pre_auth_number,
 * diagnosis_code, admission_date, discharge_date), so PostgREST
 * rejected EVERY submission with PGRST204 and no claim was ever
 * created — silently, from the user's seat. The three date/pre-auth
 * columns were added by migration 20261202_insurance_claims_form_columns;
 * the diagnosis field maps onto the real columns here:
 *   - a leading ICD-10-looking code goes to diagnosis_codes (text[]),
 *   - the full typed text always lands in diagnosis_text.
 * Nothing is invented: text that is not a code is never coded.
 */

/** Columns the TPA insert is allowed to send — pinned by tests against
 *  the live insurance_claims schema (2026-12-02, incl. the form-columns
 *  migration). If the table gains a column the form needs, add it here
 *  AND to the pin list in the round-3 test. */
export const TPA_CLAIM_INSERT_COLUMNS = [
  "institution_id",
  "created_by",
  "patient_id",
  "patient_name",
  "insurance_provider",
  "policy_number",
  "claim_amount",
  "pre_auth_number",
  "diagnosis_codes",
  "diagnosis_text",
  "admission_date",
  "discharge_date",
  "invoice_id",
  "hospital_billing_id",
  "status",
  "created_at",
] as const;

export interface TpaClaimFormLike {
  patient_name: string;
  insurance_provider: string;
  policy_number: string;
  claim_amount: string;
  pre_auth_number: string;
  diagnosis: string;
  admission_date: string;
  discharge_date: string;
}

const ICD10_LEADING = /^([A-Za-z][0-9]{2}(?:\.[0-9A-Za-z]{1,4})?)\b/;

/**
 * Map the free-typed "Diagnosis / ICD Code" field onto the real
 * columns. "E11.9" or "E11.9 - Type 2 Diabetes" → codes ["E11.9"];
 * "Pneumonia, unspecified" → no codes, text only.
 */
export function mapDiagnosisInput(raw: string): {
  diagnosis_codes: string[] | null;
  diagnosis_text: string | null;
} {
  const text = (raw || "").trim();
  if (!text) return { diagnosis_codes: null, diagnosis_text: null };
  const m = text.match(ICD10_LEADING);
  return {
    diagnosis_codes: m ? [m[1].toUpperCase()] : null,
    diagnosis_text: text,
  };
}

/** Strip characters that would break a PostgREST `or=` filter value. */
export function sanitizeInsurerTerm(term: string): string {
  return (term || "").replace(/[,()*%]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Insurer directory search must match the payer CODE as well as the
 * name: the NHIMA row's name is "National Health Insurance Management
 * Authority", so a name-only ilike for "NHIMA" returned zero rows and
 * the picker reported "No insurer matches 'NHIMA'" for the one insurer
 * that exists. Returns a PostgREST or-filter over name + code.
 */
export function insurerSearchOrFilter(term: string): string | null {
  const t = sanitizeInsurerTerm(term);
  if (!t) return null;
  return `name.ilike.%${t}%,code.ilike.%${t}%`;
}

/** Build the exact insert payload for a manual TPA claim. */
export function buildTpaClaimInsert(args: {
  form: TpaClaimFormLike;
  institutionId: string;
  createdBy: string | null | undefined;
  patientId: string | null;
  invoiceId: string | null;
  now?: Date;
}): Record<string, unknown> {
  const { form, institutionId, createdBy, patientId, invoiceId } = args;
  const diagnosis = mapDiagnosisInput(form.diagnosis);
  return {
    institution_id: institutionId,
    created_by: createdBy ?? null,
    patient_id: patientId,
    patient_name: form.patient_name.trim(),
    insurance_provider: form.insurance_provider.trim(),
    policy_number: form.policy_number.trim(),
    claim_amount: Number(form.claim_amount),
    pre_auth_number: form.pre_auth_number.trim() || null,
    diagnosis_codes: diagnosis.diagnosis_codes,
    diagnosis_text: diagnosis.diagnosis_text,
    admission_date: form.admission_date || null,
    discharge_date: form.discharge_date || null,
    // Linkage: the picker/admission context is a HOSPITAL bill, and
    // insurance_claims.invoice_id FKs to the separate billing_invoices
    // table — writing a hospital_billing id there violates the FK
    // (proven live, round 3). hospital_billing_id is the hospital-bill
    // link (same column the NHIMA claims path uses).
    invoice_id: null,
    hospital_billing_id: invoiceId,
    status: "draft",
    created_at: (args.now ?? new Date()).toISOString(),
  };
}
