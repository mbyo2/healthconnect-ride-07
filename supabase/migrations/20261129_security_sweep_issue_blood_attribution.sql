-- Security sweep 2026-11-29 — issue_blood audit attribution.
-- APPLIED LIVE 2026-11-29 via Management API; this file is the drift-rule record.
--
-- Finding (Low): v_issued_by was COALESCE(p_issued_by, auth.uid()), so an
-- authenticated blood-bank user could attribute a blood issue (and its audit
-- row) to a colleague by passing their id. Now: when a caller is signed in,
-- the issuer is always auth.uid(); the parameter is honoured only for
-- server-side (service-role) calls where auth.uid() is NULL. The existing
-- 'Not authenticated' raise still fires when neither is present.
-- Body below is the live definition with only that one line changed.

CREATE OR REPLACE FUNCTION public.issue_blood(p_request_id uuid, p_issued_by uuid DEFAULT NULL::uuid, p_notes text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_request RECORD;
    v_inventory RECORD;
      v_issued_by UUID;
        v_audit_id UUID;
        BEGIN
          v_issued_by := CASE WHEN auth.uid() IS NOT NULL THEN auth.uid() ELSE p_issued_by END;
            IF v_issued_by IS NULL THEN
                RAISE EXCEPTION 'Not authenticated';
                  END IF;
                    SELECT * INTO v_request FROM public.blood_bank_requests WHERE id = p_request_id FOR UPDATE;
                      IF NOT FOUND THEN
                          RAISE EXCEPTION 'Blood request not found';
                            END IF;
                              IF v_request.status = 'issued' THEN
                                  RAISE EXCEPTION 'Blood request already issued';
                                    END IF;
                                      IF v_request.status = 'cancelled' THEN
                                          RAISE EXCEPTION 'Cannot issue a cancelled request';
                                            END IF;
                                              IF v_request.patient_id IS NULL THEN
                                                  RAISE EXCEPTION 'Cannot issue blood: request has no linked patient';
                                                    END IF;
                                                      IF NOT public.can_access_institution_blood_bank(v_request.hospital_id) THEN
                                                          RAISE EXCEPTION 'Not authorized for this institution''s blood bank';
                                                            END IF;
                                                              SELECT * INTO v_inventory FROM public.blood_bank_inventory
                                                                WHERE hospital_id = v_request.hospital_id
                                                                  AND blood_type = v_request.blood_type
                                                                    AND lower(component_type) = lower(COALESCE(v_request.component_type, 'whole_blood'))
                                                                      ORDER BY expiry_date ASC NULLS LAST LIMIT 1 FOR UPDATE;
                                                                        IF NOT FOUND THEN
                                                                            RAISE EXCEPTION 'No inventory available';
                                                                              END IF;
                                                                                IF v_inventory.units_available < v_request.units_required THEN
                                                                                    RAISE EXCEPTION 'Insufficient stock';
                                                                                      END IF;
                                                                                        UPDATE public.blood_bank_inventory SET units_available = units_available - v_request.units_required, updated_at = now() WHERE id = v_inventory.id;
                                                                                          UPDATE public.blood_bank_requests SET status = 'issued', issued_date = now(), issued_by = v_issued_by, updated_at = now() WHERE id = v_request.id;
                                                                                            INSERT INTO public.blood_bank_audit (hospital_id, request_id, patient_id, blood_type, component_type, units_issued, issued_by, action, notes)
                                                                                              VALUES (v_request.hospital_id, v_request.id, v_request.patient_id, v_request.blood_type, v_request.component_type, v_request.units_required, v_issued_by, 'issued', p_notes)
                                                                                                RETURNING id INTO v_audit_id;
                                                                                                  RETURN v_audit_id;
                                                                                                  END;
                                                                                                  $function$
