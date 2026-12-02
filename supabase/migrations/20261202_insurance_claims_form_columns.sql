-- Round-3 fix (2026-12-02): the Insurance TPA "New Claim" form
-- (src/components/hospital/InsuranceTPA.tsx) has always collected a
-- pre-authorisation number and admission/discharge dates, but the
-- insurance_claims table never had those columns — every TPA claim
-- submission failed with PGRST204 ("Could not find the 'admission_date'
-- column of 'insurance_claims' in the schema cache"), proven live by
-- replaying the form's exact insert as a billing user (HTTP 400 in ~1s,
-- zero claims created). Additive only: add the three columns the form
-- already promises to capture. No new table, so no new GRANTs are
-- needed — the table's existing scoped grants/RLS stand.

alter table public.insurance_claims
  add column if not exists pre_auth_number text,
  add column if not exists admission_date date,
  add column if not exists discharge_date date;

comment on column public.insurance_claims.pre_auth_number is
  'Payer pre-authorisation number captured on the manual (TPA) claim form.';
comment on column public.insurance_claims.admission_date is
  'Admission date captured on the manual (TPA) claim form / from the linked invoice admission.';
comment on column public.insurance_claims.discharge_date is
  'Discharge date captured on the manual (TPA) claim form / from the linked invoice admission.';
