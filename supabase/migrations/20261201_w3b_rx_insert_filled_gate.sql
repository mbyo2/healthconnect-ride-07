-- Wave 3 follow-up fix (2026-12-01 swarm, agent W3) — Rx INSERT filled gate.
--
-- Residual flagged by W2-2, PROVEN LIVE by W3 (2026-12-01): a prescriber
-- could INSERT a comprehensive_prescriptions row with status='filled' /
-- fulfillment_status='filled' by direct REST call, with ZERO stock
-- movement (probe row ad187ecc-0528-4c7e-b67f-35cff3e6d84e, Clinic C,
-- qty 5, 0 batch_stock_movements). The W2-2 gate
-- (gate_rx_filled_on_dispense, BEFORE UPDATE) never fires on INSERT, so
-- the row was born filled without any medicine leaving the shelf.
--
-- Why force-to-pending instead of RAISE: at INSERT time the prescription
-- has definitionally dispensed 0 units (no movement can reference a row
-- that does not exist yet), so every filled-on-insert is false by
-- construction. Forcing to 'pending' keeps the legitimate direct-dispense
-- dialog working: it INSERTs 'filled' then FEFO-dispenses, and now flips
-- the row to 'filled' with an UPDATE afterwards (PrescriptionFulfillment
-- .tsx — the UPDATE gate permits that transition once dispensed >= qty).
-- A RAISE would break that dialog for its prescriber users.
--
-- The trigger is deliberately unconditional: it does not consult
-- prescription_dispensed_quantity (always 0 for a not-yet-existing row)
-- and does not need the caller's role — no INSERT of a filled
-- prescription is ever legitimate, whoever the caller is.
--
-- No other client INSERTs a filled prescription: PrescriptionWriter
-- inserts 'pending'; the only 'filled' insert in the codebase is the
-- direct-dispense dialog (PrescriptionFulfillment.tsx:252), which is
-- updated in the same change to PATCH to 'filled' after FEFO succeeds.

CREATE OR REPLACE FUNCTION public.gate_rx_insert_pending()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- A prescription cannot be born filled: nothing has been dispensed yet.
  -- Force any filled/partially_filled insert back to pending; the row is
  -- flipped to filled by an UPDATE once the stock has actually moved
  -- (gate_rx_filled_on_dispense permits that transition).
  IF NEW.status IN ('filled', 'partially_filled')
     OR NEW.fulfillment_status IN ('filled', 'partially_filled') THEN
    NEW.status := 'pending';
    NEW.fulfillment_status := 'pending';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_gate_rx_insert_pending ON public.comprehensive_prescriptions;

CREATE TRIGGER trg_gate_rx_insert_pending
  BEFORE INSERT ON public.comprehensive_prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.gate_rx_insert_pending();

-- Trigger-function ACL matches the sibling gates on this table
-- (validate_pharmacist_rx_update, enforce_prescription_safety,
-- gate_rx_filled_on_dispense): postgres + service_role only.
REVOKE ALL ON FUNCTION public.gate_rx_insert_pending() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gate_rx_insert_pending() TO postgres, service_role;
