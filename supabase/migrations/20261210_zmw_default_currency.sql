-- ============================================================
-- ZMW as the default currency for Zambian institutions/users.
-- CEO order 2026-12-03: "Make sure Zambian kwacha is the
-- default currency for Zambians."
--
-- Audit (live, 2026-12-03): the app layer already defaults to
-- ZMW everywhere (useCurrency BASE_CURRENCY, registration and
-- settings forms, procedure-pricing writers, receipt PDFs).
-- Four database-level traps remained where a record created
-- without an explicit currency landed in USD:
--   1. public.countries — the Zambia row itself carried
--      currency='USD', currency_symbol='$' (currency_code was
--      already 'ZMW'), so surfaces reading the countries table
--      (e.g. MultiCenterManagement) showed Zambia as "ZMW ($)".
--   2. public.institution_procedure_pricing.currency default 'USD'
--   3. public.subscription_plans.currency default 'USD'
--      (all live plans are ZMW; the admin form sends no currency)
--   4. public.revenue_events.currency default 'USD'
-- Existing records that legitimately hold another currency are
-- NOT rewritten; non-Zambian behaviour is unchanged (procedure
-- pricing for a non-Zambian institution derives that country's
-- currency from country_configurations when currency is NULL).
-- ============================================================

-- 1) Zambia's own reference row: Kwacha, symbol K.
UPDATE public.countries
SET currency = 'ZMW', currency_symbol = 'K'
WHERE code = 'ZM'
  AND (currency <> 'ZMW' OR currency_symbol <> 'K');

-- 2) Procedure pricing: default ZMW, and derive from the
--    institution's country when a writer sends currency NULL
--    (an explicit NULL bypasses the column default in Postgres).
ALTER TABLE public.institution_procedure_pricing
  ALTER COLUMN currency SET DEFAULT 'ZMW';

CREATE OR REPLACE FUNCTION public.derive_procedure_pricing_currency()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country_code text;
  v_currency text;
BEGIN
  IF NEW.currency IS NULL THEN
    SELECT country_code INTO v_country_code
    FROM public.healthcare_institutions
    WHERE id = NEW.institution_id;
    IF v_country_code IS NOT NULL THEN
      SELECT currency_code INTO v_currency
      FROM public.country_configurations
      WHERE country_code = v_country_code;
    END IF;
    NEW.currency := COALESCE(v_currency, 'ZMW');
  END IF;
  RETURN NEW;
END;
$function$;

-- Trigger helper: fired by the trigger only, never called directly.
REVOKE ALL ON FUNCTION public.derive_procedure_pricing_currency() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_derive_procedure_pricing_currency ON public.institution_procedure_pricing;
CREATE TRIGGER trg_derive_procedure_pricing_currency
BEFORE INSERT OR UPDATE ON public.institution_procedure_pricing
FOR EACH ROW EXECUTE FUNCTION public.derive_procedure_pricing_currency();

-- 3) Platform subscription plans default to ZMW.
ALTER TABLE public.subscription_plans
  ALTER COLUMN currency SET DEFAULT 'ZMW';

-- 4) Platform revenue events default to ZMW.
ALTER TABLE public.revenue_events
  ALTER COLUMN currency SET DEFAULT 'ZMW';
