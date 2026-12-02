-- NHIMA claims round-2 (2026-12-02): indexes for the claims panel's
-- institution-scoped list queries.
--
-- Diagnosis: the panel filters insurance_claims by institution_id
-- (ordered by created_at desc) and hospital_billing by hospital_id +
-- insurance_provider; neither leading column had an index (the only
-- hospital_billing institution index is on the legacy institution_id
-- column, not hospital_id). Server execution is currently ~0.2–4 ms on
-- today's small tables, so this is scale hygiene, not the cause of the
-- 20–35 s spinners seen in the cloud-browser retest (that latency is
-- round-trip time multiplied by serial request chains — fixed in the
-- client). Additive only; no grants change (indexes need none).

CREATE INDEX IF NOT EXISTS idx_insurance_claims_institution_created
  ON public.insurance_claims (institution_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_hospital_billing_hospital_provider_created
  ON public.hospital_billing (hospital_id, insurance_provider, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_claim_lines_claim_index
  ON public.insurance_claim_lines (claim_id, line_index);
