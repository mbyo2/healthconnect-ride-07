-- ZRA Smart Invoice — thread the refund reason into credit notes
-- (2026-12-03, fixes gap G1 from the official-documentation research).
--
-- Problem: zra-declare hardcoded rfdRsnCd '06' on every credit note.
-- Under the CURRENT VSDC API specification (Sep 2026) section 6.15
-- (code class 32), 06 means "Excess supplies" — not a refund. The
-- reason a refund was given was captured by refund_billing_invoice
-- (p_reason) but only appended to the invoice notes, where the
-- declaration worker could not use it.
--
-- This migration stores the reason structurally and carries it to
-- the queued credit-note submission:
--   billing_invoices.refund_reason   — set by refund_billing_invoice
--   fiscal_submissions.refund_reason — copied by the queue trigger
-- zra-declare then maps the text to the spec's class-32 code
-- (zraRefundReason in _shared/zra.ts): a specific cause maps to its
-- code; a plain refund carries 07 "Other" with the reason in brief.
--
-- Both function bodies below are the LIVE definitions (verified via
-- pg_get_functiondef 2026-12-03: refund = 20261124 payments-audit
-- version with the money-reversal loop; queue = 20261121 Zambia-gate
-- version) with only the refund_reason deltas marked. CREATE OR
-- REPLACE preserves the existing ACLs.

ALTER TABLE public.billing_invoices
  ADD COLUMN IF NOT EXISTS refund_reason text;

ALTER TABLE public.fiscal_submissions
  ADD COLUMN IF NOT EXISTS refund_reason text;

-- ------------------------------------------------------------------
-- refund_billing_invoice: identical to live, plus refund_reason.
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.refund_billing_invoice(p_invoice_id uuid, p_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_invoice public.billing_invoices;
  v_pay public.payments%ROWTYPE;
  v_refund_id uuid;
  v_rev jsonb;
BEGIN
  IF v_caller IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to refund an invoice.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_invoice FROM public.billing_invoices
  WHERE id = p_invoice_id FOR UPDATE;
  IF v_invoice.id IS NULL THEN
    RAISE EXCEPTION 'That invoice could not be found.';
  END IF;

  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_invoice.institution_id)
     AND NOT public.has_admin_scope(v_caller)
     AND NOT public.is_institution_finance_staff(v_invoice.institution_id) THEN
    RAISE EXCEPTION 'Only this institution''s billing team can refund an invoice.'
      USING ERRCODE = '42501';
  END IF;

  IF v_invoice.status = 'refunded' THEN
    RAISE EXCEPTION 'This invoice has already been refunded.';
  END IF;
  IF v_invoice.status NOT IN ('paid', 'partial') THEN
    RAISE EXCEPTION 'Only an invoice that has been paid can be refunded.';
  END IF;

  UPDATE public.billing_invoices
  SET status = 'refunded',
      -- DELTA: keep the reason structurally for the ZRA credit note.
      refund_reason = NULLIF(btrim(COALESCE(p_reason, '')), ''),
      notes = CASE
        WHEN p_reason IS NULL OR btrim(p_reason) = '' THEN notes
        ELSE COALESCE(notes || E'\n', '') || 'Refund: ' || btrim(p_reason)
      END,
      updated_at = now()
  WHERE id = p_invoice_id
  RETURNING * INTO v_invoice;

  FOR v_pay IN
    SELECT * FROM public.payments
     WHERE metadata->>'reference_type' = 'invoice'
       AND metadata->>'reference_id' = p_invoice_id::text
       AND status = 'completed'
  LOOP
    INSERT INTO public.refunds (payment_id, amount, reason, status)
    VALUES (v_pay.id, v_pay.amount, COALESCE(p_reason, 'Invoice refund'), 'completed')
    RETURNING id INTO v_refund_id;

    v_rev := public.reverse_payment_splits(v_pay.id, v_pay.amount);
    UPDATE public.refunds
       SET status = CASE WHEN COALESCE((v_rev->>'shortfall')::numeric, 0) > 0 THEN 'partial' ELSE 'completed' END,
           metadata = v_rev,
           updated_at = now()
     WHERE id = v_refund_id;

    UPDATE public.payments SET status = 'refunded', updated_at = now() WHERE id = v_pay.id;
  END LOOP;

  RETURN to_jsonb(v_invoice);
END;
$function$;

-- ------------------------------------------------------------------
-- queue_zra_declaration: identical to live (Zambia gate first),
-- plus refund_reason copied onto the credit-note submission.
-- ------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.queue_zra_declaration()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_settings public.institution_smart_invoice_settings;
  v_sale public.fiscal_submissions;
BEGIN
  -- ZAMBIA-ONLY: ZRA Smart Invoice never applies elsewhere.
  IF NOT public.zra_country_eligible(NEW.institution_id) THEN
    RETURN NEW;
  END IF;

  -- Only institutions whose ZRA device is initialized declare.
  SELECT * INTO v_settings
  FROM public.institution_smart_invoice_settings
  WHERE institution_id = NEW.institution_id;
  IF v_settings.id IS NULL OR v_settings.initialized_at IS NULL THEN
    RETURN NEW;
  END IF;

  -- Sale: the invoice just became fully paid.
  IF NEW.status = 'paid'
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'paid')
     AND COALESCE(NEW.total_amount, 0) > 0 THEN
    INSERT INTO public.fiscal_submissions
      (institution_id, billing_invoice_id, kind, status, idempotency_key)
    VALUES
      (NEW.institution_id, NEW.id, 'sale', 'queued', gen_random_uuid())
    ON CONFLICT (billing_invoice_id, kind)
      WHERE billing_invoice_id IS NOT NULL AND status IN ('queued', 'sending', 'sent')
      DO NOTHING;
    IF FOUND THEN
      UPDATE public.billing_invoices
      SET zra_declaration_status = 'awaiting'
      WHERE id = NEW.id AND zra_declaration_status <> 'declared';
    END IF;
    RETURN NEW;
  END IF;

  -- Credit note: a previously paid invoice was refunded / cancelled
  -- after its sale was declared to ZRA.
  IF TG_OP = 'UPDATE'
     AND OLD.status IN ('paid', 'partial')
     AND NEW.status IN ('refunded', 'cancelled') THEN
    SELECT * INTO v_sale
    FROM public.fiscal_submissions
    WHERE billing_invoice_id = NEW.id AND kind = 'sale' AND status = 'sent'
    ORDER BY created_at DESC
    LIMIT 1;
    IF v_sale.id IS NOT NULL THEN
      INSERT INTO public.fiscal_submissions
        (institution_id, billing_invoice_id, kind, status, idempotency_key,
         original_submission_id, refund_reason)
      VALUES
        (NEW.institution_id, NEW.id, 'credit_note', 'queued', gen_random_uuid(),
         -- DELTA: the reason captured at refund time (NULL for a
         -- plain cancellation, which maps to 07 "Other" downstream).
         v_sale.id, NEW.refund_reason)
      ON CONFLICT (billing_invoice_id, kind)
        WHERE billing_invoice_id IS NOT NULL AND status IN ('queued', 'sending', 'sent')
        DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;
