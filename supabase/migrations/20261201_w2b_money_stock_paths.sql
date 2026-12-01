-- Wave 2 fix 2026-12-01 (agent W2-2) — money/stock paths, live-proven Wave-1 defects.
-- APPLIED LIVE via Management API; this file is the drift-rule record.
--
-- C-D2 (HIGH) — fill + till-sale double-deducts stock for one prescription.
--   Wave-1 repro (Clinic C, batch BATCH-C-001): Rx4 qty 5 FEFO-filled
--   (batch 76->71, movement 18347763) then POS-sold for the same 5 units
--   (batch 71->66, movement 7064addc). create_pos_sale guarded against
--   already-billed and already-paid, but not already-dispensed.
--   Fix: (a) create_pos_sale refuses a sale whose prescription has no
--   undispensed units left, and caps the prescription's own medicine at
--   the undispensed remainder; (b) dispense_medicine_batches refuses an
--   rx_fill / rx_dispense that would dispense past the prescription
--   quantity net of already-dispensed and already-till-paid units —
--   the reverse order (sell-then-fill) is the same hole mirrored.
--   Both guards read the batch ledger through the new helper
--   prescription_dispensed_quantity (rx_fill + rx_dispense movements
--   filed against the prescription, plus pos_sale movements filed
--   against the prescription's till sales, matched by medicine name —
--   the same name match prescription_till_paid uses). No explicit
--   UPDATE of stock is added anywhere: the BEFORE INSERT trigger
--   trg_apply_batch_movement still owns the deduction and corrects
--   quantity_after (AGENTS.md lesson — never add a second deduction).
--   Refills: approve_prescription_refill only bumps refills_remaining;
--   no live path dispenses against it, so the cap is the prescription
--   quantity. A future refill-dispense path must use its own
--   reference_type with its own accounting, not rx_fill.
--
-- C-D5 (MEDIUM) — a prescription can be flagged "filled" by direct REST
--   PATCH with zero stock movement (Wave-1 repro: pharmacist PATCHed
--   Rx1 to filled before any batch or movement existed).
--   Fix: BEFORE UPDATE trigger gate_rx_filled_on_dispense — a transition
--   INTO 'filled' requires dispensed >= quantity; into
--   'partially_filled' requires dispensed > 0; anything else (cancel,
--   claim, notes) is untouched. UPDATE-only, deliberately: the direct
--   pharmacy dispensing dialog legitimately INSERTs status='filled'
--   and dispenses immediately after in the same action
--   (PrescriptionFulfillment.tsx), so an INSERT gate would break it.
--
-- C-D1 (HIGH) — hospital bills invisible on the Billing page — is fixed
--   in the CLIENT (src/pages/Billing.tsx reads hospital_billing too),
--   NOT by a database mirror, and NOT in this migration. A mirror into
--   billing_invoices was rejected on evidence: trg_queue_zra_declaration
--   fires on billing_invoices INSERT/UPDATE OF status, so a mirrored row
--   flipped to 'paid' by a Billing-page payment would queue a ZRA sale
--   declaration for a hospital bill (hospital_billing must NEVER declare
--   — it is not the invoice of record); and Billing-page payments write
--   billing_payments, which would update the mirror's paid/balance while
--   hospital_billing stayed untouched — a second payable ledger.
--   billing_invoices also has no patient_portion / insurer_portion
--   columns, so a mirror would drop the insurance split.
--
-- A-D2 (LOW) — manual invoices record the insurer name but no monetary
--   split: NO-CHANGE, by design (see w2-2-fixes.md for the ruling with
--   code citations). Nothing in this migration touches
--   create_manual_invoice or create_hospital_bill.
--
-- Live bases verified first (pg_get_functiondef 2026-12-01):
--   * create_pos_sale: live = repo 20261029 version + the 20261123
--     server-side tax lines (resolve_item_tax_rate) that no repo
--     migration captures — this file carries the live body forward,
--     tax lines included, so the fix does not regress them.
--   * dispense_medicine_batches: live == repo 20261119 resync version.
-- ACLs: CREATE OR REPLACE preserves the existing grants (authenticated
--   + service_role execute on all three functions); the scoped
--   REVOKE/GRANT lines below re-assert them explicitly, per the
--   20261029 precedent.

-- ---------------------------------------------------------------------
-- Helper: total units physically dispensed for one prescription.
-- rx_fill / rx_dispense movements are filed against the prescription
-- itself; pos_sale movements are filed against the sale, linked back
-- through pos_sales.prescription_id and matched by medicine name
-- (same match as prescription_till_paid). Net of reversals.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prescription_dispensed_quantity(p_prescription_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_med_name text;
  v_qty integer := 0;
BEGIN
  SELECT medication_name INTO v_med_name
  FROM public.comprehensive_prescriptions
  WHERE id = p_prescription_id;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  -- Fills / direct dispenses: movements filed against the prescription.
  SELECT COALESCE(SUM(-quantity_change), 0) INTO v_qty
  FROM public.batch_stock_movements
  WHERE reference_id = p_prescription_id
    AND reference_type IN ('rx_fill', 'rx_dispense');

  -- Till sales: movements filed against the POS sale, linked back via
  -- pos_sales.prescription_id, same medicine name.
  SELECT v_qty + COALESCE(SUM(-m.quantity_change), 0) INTO v_qty
  FROM public.batch_stock_movements m
  JOIN public.pos_sales s ON s.id = m.reference_id
  JOIN public.medicine_batches b ON b.id = m.batch_id
  JOIN public.medication_inventory mi ON mi.id = b.inventory_item_id
  WHERE m.reference_type = 'pos_sale'
    AND s.prescription_id = p_prescription_id
    AND b.inventory_table = 'medication_inventory'
    AND lower(btrim(mi.medication_name)) = lower(btrim(v_med_name));

  RETURN v_qty;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.prescription_dispensed_quantity(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prescription_dispensed_quantity(uuid) TO authenticated, service_role;

-- ---------------------------------------------------------------------
-- create_pos_sale + already-dispensed guard (C-D2).
-- Base: live definition (20261029 + 20261123 server-side tax).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_pos_sale(p_pharmacy_id uuid, p_items jsonb, p_customer_name text DEFAULT NULL::text, p_customer_phone text DEFAULT NULL::text, p_payment_method text DEFAULT 'cash'::text, p_payment_reference text DEFAULT NULL::text, p_discount_percent numeric DEFAULT 0, p_prescription_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_cashier uuid := auth.uid();
  v_line jsonb;
  v_item_id uuid;
  v_qty integer;
  v_inv record;
  v_line_total numeric;
  v_subtotal numeric := 0;
  v_discount_amount numeric := 0;
  v_total numeric := 0;
  v_tax numeric := 0;
  v_tax_rate numeric := 0;
  v_line_tax numeric := 0;
  v_receipt text;
  v_sale public.pos_sales%ROWTYPE;
  v_items_out jsonb := '[]'::jsonb;
  v_reserved jsonb := '{}'::jsonb;
  v_needed integer;
  -- Till/bill guard (2026-10-29)
  v_rx public.comprehensive_prescriptions%ROWTYPE;
  v_billed_invoice text;
  v_till jsonb;
  v_receipt_list text;
  -- Already-dispensed guard (2026-12-01 W2-2, C-D2)
  v_dispensed integer := 0;
  v_remaining integer;
  v_rx_qty integer := 0;
BEGIN
  IF v_cashier IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to record a sale.' USING ERRCODE = '42501';
  END IF;

  -- Same family of actors the old INSERT policy allowed, tightened to
  -- this institution: its staff, its admin, or a platform admin.
  IF NOT public.is_service_role()
     AND NOT public.is_institution_staff_member(p_pharmacy_id)
     AND NOT public.is_institution_admin(p_pharmacy_id)
     AND NOT public.has_role(v_cashier, 'admin'::app_role)
     AND NOT public.has_role(v_cashier, 'super_admin'::app_role) THEN
    RAISE EXCEPTION 'Only staff of this pharmacy can record a sale here.' USING ERRCODE = '42501';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Add at least one item to the sale.';
  END IF;

  IF p_discount_percent IS NULL OR p_discount_percent < 0 OR p_discount_percent > 15 THEN
    RAISE EXCEPTION 'Discount must be from 0 to 15 percent.';
  END IF;

  IF p_payment_method NOT IN ('cash', 'mobile_money', 'card', 'insurance') THEN
    RAISE EXCEPTION 'Choose a payment method the till supports.';
  END IF;

  -- Till/bill guard: a sale against a prescription records the link
  -- and must never become the second charge for the same medicine.
  IF p_prescription_id IS NOT NULL THEN
    -- Locked: create_hospital_bill takes the same row lock while it
    -- bills, so the two charges cannot race onto the patient.
    SELECT * INTO v_rx
    FROM public.comprehensive_prescriptions
    WHERE id = p_prescription_id
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'That prescription could not be found.';
    END IF;
    IF v_rx.pharmacy_id IS NOT NULL AND v_rx.pharmacy_id <> p_pharmacy_id THEN
      RAISE EXCEPTION 'That prescription belongs to a different pharmacy.';
    END IF;

    -- Already on the patient's hospital bill at this hospital?
    SELECT invoice_number INTO v_billed_invoice
    FROM public.hospital_billing
    WHERE hospital_id = p_pharmacy_id
      AND patient_id = v_rx.patient_id
      AND items @> jsonb_build_array(jsonb_build_object(
            'source_kind', 'prescription', 'source_id', p_prescription_id::text))
    LIMIT 1;
    IF FOUND THEN
      RAISE EXCEPTION 'This prescription is already on the patient''s hospital bill (%) — it is not charged again at the till.', v_billed_invoice;
    END IF;

    -- Already fully paid at this till?
    v_till := public.prescription_till_paid(p_prescription_id, p_pharmacy_id);
    IF COALESCE((v_till ->> 'paid_quantity')::integer, 0) >= COALESCE(v_rx.quantity, 1) THEN
      SELECT string_agg(x, ', ') INTO v_receipt_list
      FROM jsonb_array_elements_text(COALESCE(v_till -> 'receipt_numbers', '[]'::jsonb)) x;
      RAISE EXCEPTION 'This prescription was already paid for at the till (receipt %) — it is not charged again.', COALESCE(v_receipt_list, 'on record');
    END IF;

    -- Already-dispensed guard (2026-12-01 W2-2, C-D2): a prescription
    -- already filled at the dispensary has taken its units off the
    -- shelf — selling it again would deduct the same stock twice.
    -- Refuse when nothing remains; the per-line cap below refuses any
    -- quantity past the remainder.
    v_dispensed := public.prescription_dispensed_quantity(p_prescription_id);
    v_remaining := COALESCE(v_rx.quantity, 1) - v_dispensed;
    IF v_remaining <= 0 THEN
      RAISE EXCEPTION 'This prescription was already dispensed (% of % units) — it is not charged again at the till.', v_dispensed, COALESCE(v_rx.quantity, 1);
    END IF;
  END IF;

  -- Price every line from the catalogue BEFORE writing anything.
  FOR v_line IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    IF (v_line ->> 'medication_inventory_id') ~ '^[0-9a-fA-F-]{36}$' THEN
      v_item_id := (v_line ->> 'medication_inventory_id')::uuid;
    ELSE
      v_item_id := NULL;
    END IF;
    IF v_item_id IS NULL THEN
      RAISE EXCEPTION 'Every item on a sale must come from the dispensary price list. Add the item to inventory first, then sell it.';
    END IF;
    v_qty := COALESCE((v_line ->> 'quantity')::integer, 0);
    IF v_qty < 1 THEN
      RAISE EXCEPTION 'Each item needs a quantity of at least 1.';
    END IF;

    SELECT * INTO v_inv
    FROM public.medication_inventory
    WHERE id = v_item_id AND institution_id = p_pharmacy_id
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'That item is not on this pharmacy''s price list.';
    END IF;
    IF v_inv.unit_price IS NULL THEN
      RAISE EXCEPTION 'The item "%" has no set price yet. Ask a manager to set its price in inventory first.', v_inv.medication_name;
    END IF;
    -- Duplicate lines for one item reserve cumulatively: the stock
    -- deduction trigger only fires later, at item insert.
    v_needed := COALESCE((v_reserved ->> v_item_id::text)::integer, 0) + v_qty;
    IF v_inv.quantity_available < v_needed THEN
      RAISE EXCEPTION 'Not enough stock for "%": % available.', v_inv.medication_name, v_inv.quantity_available;
    END IF;
    v_reserved := jsonb_set(v_reserved, ARRAY[v_item_id::text], to_jsonb(v_needed));

    -- Count the prescription's own medicine in this sale, so the
    -- remainder cap below applies to it (other cart items unaffected).
    IF p_prescription_id IS NOT NULL
       AND lower(btrim(v_inv.medication_name)) = lower(btrim(v_rx.medication_name)) THEN
      v_rx_qty := v_rx_qty + v_qty;
    END IF;

    v_line_total := round(v_qty * v_inv.unit_price, 2);
    v_tax_rate := public.resolve_item_tax_rate(p_pharmacy_id, v_inv.tax_template_id, 0);
    v_line_tax := round(v_line_total * v_tax_rate, 2);
    v_tax := v_tax + v_line_tax;
    v_subtotal := v_subtotal + v_line_total;
    v_items_out := v_items_out || jsonb_build_object(
      'medication_inventory_id', v_inv.id,
      'item_name', btrim(v_inv.medication_name || ' ' || COALESCE(v_inv.dosage, '')),
      'quantity', v_qty,
      'unit_price', v_inv.unit_price,
      'discount', 0,
      'total', v_line_total,
      'tax_rate', round(v_tax_rate * 100, 3),
      'tax', v_line_tax,
      'batch_number', v_inv.batch_number
    );
  END LOOP;

  -- Already-dispensed remainder cap (C-D2): a partly dispensed
  -- prescription may only be sold for the units still undispensed.
  IF p_prescription_id IS NOT NULL AND v_rx_qty > v_remaining THEN
    RAISE EXCEPTION 'Only % of % units of this prescription remain undispensed — the sale asks for % units of %.', v_remaining, COALESCE(v_rx.quantity, 1), v_rx_qty, v_rx.medication_name;
  END IF;

  v_discount_amount := round(v_subtotal * p_discount_percent / 100, 2);
  v_tax := round(v_tax * (1 - COALESCE(p_discount_percent, 0) / 100), 2);
  v_total := v_subtotal - v_discount_amount + v_tax;
  v_receipt := public.generate_receipt_number(p_pharmacy_id);

  INSERT INTO public.pos_sales (
    pharmacy_id, cashier_id, customer_name, customer_phone, sale_type,
    subtotal, tax_amount, discount_amount, total_amount,
    payment_method, payment_reference, receipt_number, status,
    prescription_id
  ) VALUES (
    p_pharmacy_id, v_cashier, p_customer_name, p_customer_phone,
    CASE WHEN p_prescription_id IS NULL THEN 'walk_in' ELSE 'prescription' END,
    v_subtotal, v_tax, v_discount_amount, v_total,
    p_payment_method, p_payment_reference, v_receipt, 'completed',
    p_prescription_id
  )
  RETURNING * INTO v_sale;

  -- Item inserts fire pos_sale_item_deduct_inventory (quantity_available)
  -- and each line is FEFO-dispensed against the batch ledger in the
  -- same transaction — the exact pair of effects the old client flow
  -- performed non-atomically. Any failure rolls the whole sale back.
  FOR v_line IN SELECT * FROM jsonb_array_elements(v_items_out)
  LOOP
    INSERT INTO public.pos_sale_items (
      sale_id, medication_inventory_id, item_name, quantity,
      unit_price, discount, total, batch_number
    ) VALUES (
      v_sale.id,
      (v_line ->> 'medication_inventory_id')::uuid,
      v_line ->> 'item_name',
      (v_line ->> 'quantity')::integer,
      (v_line ->> 'unit_price')::numeric,
      0,
      (v_line ->> 'total')::numeric,
      v_line ->> 'batch_number'
    );

    PERFORM public.dispense_medicine_batches(
      p_pharmacy_id,
      'medication_inventory',
      (v_line ->> 'medication_inventory_id')::uuid,
      (v_line ->> 'quantity')::integer,
      'pos_sale',
      v_sale.id,
      'POS sale ' || v_receipt
    );
  END LOOP;

  RETURN jsonb_build_object(
    'sale', to_jsonb(v_sale),
    'items', v_items_out
  );
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.create_pos_sale(uuid, jsonb, text, text, text, text, numeric, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_pos_sale(uuid, jsonb, text, text, text, text, numeric, uuid) TO authenticated, service_role;

-- ---------------------------------------------------------------------
-- dispense_medicine_batches + rx_fill / rx_dispense guard (C-D2,
-- reverse order: sell-then-fill). Base: live definition, identical
-- to repo 20261119_launch_gate_drift_resync.sql.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.dispense_medicine_batches(p_institution_id uuid, p_inventory_table text, p_inventory_item_id uuid, p_quantity integer, p_reference_type text DEFAULT NULL::text, p_reference_id uuid DEFAULT NULL::uuid, p_notes text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_remaining INTEGER := p_quantity;
  v_batch RECORD;
  v_take INTEGER;
  v_alloc JSONB := '[]'::jsonb;
  -- Already-dispensed guard (2026-12-01 W2-2, C-D2 reverse order)
  v_rx public.comprehensive_prescriptions%ROWTYPE;
  v_rem integer;
BEGIN
  IF NOT public.is_service_role() AND auth.role() IS NOT NULL THEN
    IF NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'))
       AND NOT EXISTS (SELECT 1 FROM public.healthcare_institutions hi WHERE hi.id = p_institution_id AND hi.admin_id = auth.uid())
       AND NOT EXISTS (SELECT 1 FROM public.institution_staff st WHERE st.institution_id = p_institution_id AND st.provider_id = auth.uid() AND COALESCE(st.is_active, true)) THEN
      RAISE EXCEPTION 'Only pharmacy staff of this institution can dispense its stock.' USING ERRCODE = '42501';
    END IF;
  END IF;
  IF p_quantity IS NULL OR p_quantity <= 0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;
  IF p_inventory_table NOT IN ('pharmacy_inventory', 'medication_inventory') THEN RAISE EXCEPTION 'Unknown inventory table: %', p_inventory_table; END IF;

  -- Already-dispensed / already-paid guard (C-D2 reverse order): a
  -- prescription fill must never dispense units the patient already
  -- paid for at the till, or units already filled. Without this,
  -- sell-then-fill deducts the same stock twice — the mirror image of
  -- the fill-then-sell hole closed in create_pos_sale above.
  IF p_reference_type IN ('rx_fill', 'rx_dispense') AND p_reference_id IS NOT NULL THEN
    SELECT * INTO v_rx FROM public.comprehensive_prescriptions WHERE id = p_reference_id;
    IF FOUND THEN
      v_rem := COALESCE(v_rx.quantity, 1) - public.prescription_dispensed_quantity(p_reference_id);
      IF p_quantity > v_rem THEN
        RAISE EXCEPTION 'Only % of % units of this prescription remain to dispense (% already dispensed).', GREATEST(v_rem, 0), COALESCE(v_rx.quantity, 1), COALESCE(v_rx.quantity, 1) - GREATEST(v_rem, 0);
      END IF;
    END IF;
  END IF;

  FOR v_batch IN SELECT id, batch_number, expiry_date, quantity_remaining, unit_cost FROM public.medicine_batches WHERE institution_id = p_institution_id AND inventory_table = p_inventory_table AND inventory_item_id = p_inventory_item_id AND is_active AND qa_status = 'approved' AND expiry_date >= CURRENT_DATE AND quantity_remaining > 0 ORDER BY expiry_date ASC, received_at ASC FOR UPDATE
  LOOP
    EXIT WHEN v_remaining <= 0;
    v_take := LEAST(v_batch.quantity_remaining, v_remaining);
    INSERT INTO public.batch_stock_movements (institution_id, batch_id, movement_type, quantity_change, quantity_after, unit_cost, reference_type, reference_id, notes) VALUES (p_institution_id, v_batch.id, 'dispense', -v_take, 0, v_batch.unit_cost, p_reference_type, p_reference_id, COALESCE(p_notes, 'FEFO dispense'));
    v_alloc := v_alloc || jsonb_build_object('batch_id', v_batch.id, 'batch_number', v_batch.batch_number, 'expiry_date', v_batch.expiry_date, 'quantity', v_take, 'unit_cost', v_batch.unit_cost);
    v_remaining := v_remaining - v_take;
  END LOOP;
  IF v_remaining > 0 THEN RAISE EXCEPTION 'Insufficient dispensable stock: short by % units (approved, unexpired batches only)', v_remaining; END IF;
  RETURN jsonb_build_object('allocated', v_alloc, 'total', p_quantity);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.dispense_medicine_batches(uuid, text, uuid, integer, text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.dispense_medicine_batches(uuid, text, uuid, integer, text, uuid, text) TO authenticated, service_role;

-- ---------------------------------------------------------------------
-- C-D5: filled only via the dispense path (BEFORE UPDATE trigger).
-- 'filled' needs dispensed >= quantity; 'partially_filled' needs
-- dispensed > 0. UPDATE-only, deliberately: the direct pharmacy
-- dispensing dialog legitimately INSERTs status='filled' and dispenses
-- immediately after in the same action (PrescriptionFulfillment.tsx),
-- so an INSERT gate would break it. The trigger is SECURITY DEFINER
-- so the ledger read bypasses RLS exactly like
-- validate_pharmacist_rx_update, the sibling gate on this table.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.gate_rx_filled_on_dispense()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_dispensed integer;
  v_qty integer;
BEGIN
  -- Only gate transitions INTO filled / partially_filled. Re-saving an
  -- already-filled row, cancelling, claiming, or editing notes passes.
  IF (NEW.status IS DISTINCT FROM OLD.status
      OR NEW.fulfillment_status IS DISTINCT FROM OLD.fulfillment_status)
     AND (NEW.status IN ('filled', 'partially_filled')
       OR NEW.fulfillment_status IN ('filled', 'partially_filled')) THEN
    v_qty := COALESCE(NEW.quantity, OLD.quantity, 1);
    v_dispensed := public.prescription_dispensed_quantity(NEW.id);
    IF NEW.status = 'filled' OR NEW.fulfillment_status = 'filled' THEN
      IF v_dispensed < v_qty THEN
        RAISE EXCEPTION 'This prescription cannot be marked filled — only % of % units have been dispensed. Dispense the medicine first.', v_dispensed, v_qty USING ERRCODE = '42501';
      END IF;
    ELSIF v_dispensed <= 0 THEN
      RAISE EXCEPTION 'This prescription cannot be marked partially filled — nothing has been dispensed yet. Dispense the medicine first.' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_gate_rx_filled_on_dispense ON public.comprehensive_prescriptions;
CREATE TRIGGER trg_gate_rx_filled_on_dispense
  BEFORE UPDATE ON public.comprehensive_prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.gate_rx_filled_on_dispense();

-- Trigger functions are never called directly: match the sibling gates
-- on this table (validate_pharmacist_rx_update, enforce_prescription_safety),
-- which grant EXECUTE to postgres + service_role only.
REVOKE EXECUTE ON FUNCTION public.gate_rx_filled_on_dispense() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gate_rx_filled_on_dispense() TO service_role;
