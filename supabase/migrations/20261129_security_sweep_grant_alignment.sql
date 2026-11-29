-- Security sweep 2026-11-29 — grant alignment for two drifted tables.
-- APPLIED LIVE 2026-11-29 via Management API; this file is the drift-rule record.
--
-- Finding (High): live, public.healthcare_institution_finance and
-- public.hospital_inventory_movements carried ALL privileges (SELECT, INSERT,
-- UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER) for BOTH anon and
-- authenticated — default-privilege drift from a direct apply. The repo
-- migrations that created the tables grant far less:
--   20261124_swarm_institution_finance.sql: authenticated DML only, no anon.
--   20261124_swarm_hospital_inventory.sql:  authenticated SELECT only, no anon.
-- TRUNCATE is not subject to RLS, so a blanket grant is an RLS bypass class
-- (same class fixed 2026-10-30 and in 20261124_swarm_least_privilege LP-2).
-- RLS policies already scoped the rows (finance: institution admins;
-- movements: staff SELECT, no client write policy at all), so aligning the
-- grants changes no working app path.
--
-- Post-fix verified live via information_schema.table_privileges and
-- has_table_privilege: anon holds nothing on either table; authenticated
-- holds exactly the repo-intended privileges.

REVOKE ALL ON public.healthcare_institution_finance FROM anon;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.healthcare_institution_finance FROM authenticated;
REVOKE ALL ON public.hospital_inventory_movements FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.hospital_inventory_movements FROM authenticated;
