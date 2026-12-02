import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  getEffectiveInstitutionModules,
  getModulePriceMap,
  resolveModuleTypeInput,
  type EffectiveModule,
  type ModulePrice,
} from "@/services/institutionModules";

export { resolveModuleTypeInput };
import {
  getInstitutionSubscriptionGate,
  type SubscriptionGateState,
} from "@/services/subscriptionStatus";

/**
 * useEffectiveInstitutionModules — THE single consumption path for an
 * institution's effective modules, shared by the Institution Dashboard
 * tab gate and the Settings → Modules & Add-ons list (round-3 fix,
 * 2026-12-02).
 *
 * Why this exists: both surfaces called getEffectiveInstitutionModules
 * through private effects with different pre-steps (the dashboard first
 * awaited the subscription gate + price map; Settings did not), and
 * the dashboard rendered its tabs from a state that starts EMPTY —
 * useModuleAccess([]) reports every non-essential tab as locked, so
 * while resolution was still in flight (or if it ever stalled) the
 * Revenue Cycle tab presented as "not enabled for this facility" with
 * an error toast on click, even though the resolved set had billing
 * live all along. Verified live: the QA hospital's chain resolves in
 * ~1s per query with billing effective-live; the lock was a client
 * state artefact, not an entitlement.
 *
 * Contract:
 *  - `resolved` is false until a resolution has actually completed;
 *    surfaces must NOT render a "not enabled" state before that.
 *  - Resolutions are cached per institution + type input, and an
 *    in-flight resolution is shared, so two surfaces mounting in the
 *    same session read ONE result and can never disagree.
 *  - The type input is `type_code ?? type`: institutions created
 *    before type_code existed carry NULL there, and feeding NULL to
 *    the archetype resolver silently downgraded a hospital to the
 *    clinic charter.
 */
export interface EffectiveModulesResult {
  modules: EffectiveModule[];
  prices: Record<string, ModulePrice>;
  gate: SubscriptionGateState | null;
  tier: string | null;
  label: string | null;
  loading: boolean;
  resolved: boolean;
}

const cache = new Map<string, EffectiveModulesResult>();
const inflight = new Map<string, Promise<EffectiveModulesResult>>();

async function resolveOnce(
  institutionId: string,
  typeInput: string | null
): Promise<EffectiveModulesResult> {
  const [gate, priceMap] = await Promise.all([
    getInstitutionSubscriptionGate(supabase as any, institutionId).catch(() => null),
    getModulePriceMap(supabase as any).catch(() => ({}) as Record<string, ModulePrice>),
  ]);
  const { tier, label, modules } = await getEffectiveInstitutionModules(
    supabase as any,
    institutionId,
    typeInput,
    { subscriptionGate: gate, modulePrices: priceMap }
  );
  return {
    modules,
    prices: priceMap,
    gate,
    tier,
    label,
    loading: false,
    resolved: true,
  };
}

export function useEffectiveInstitutionModules(
  institution: { id?: string | null; type_code?: string | null; type?: string | null } | null | undefined
): EffectiveModulesResult {
  const institutionId = institution?.id ?? null;
  const typeInput = resolveModuleTypeInput(institution);
  const cacheKey = institutionId ? `${institutionId}|${typeInput ?? ""}` : null;

  const [result, setResult] = useState<EffectiveModulesResult>(() =>
    cacheKey && cache.has(cacheKey)
      ? (cache.get(cacheKey) as EffectiveModulesResult)
      : { modules: [], prices: {}, gate: null, tier: null, label: null, loading: !!cacheKey, resolved: false }
  );

  useEffect(() => {
    if (!cacheKey || !institutionId) {
      setResult({ modules: [], prices: {}, gate: null, tier: null, label: null, loading: false, resolved: false });
      return;
    }
    const hit = cache.get(cacheKey);
    if (hit) {
      setResult(hit);
      return;
    }
    let cancelled = false;
    setResult((prev) =>
      prev.resolved && prev.modules.length
        ? prev
        : { modules: [], prices: {}, gate: null, tier: null, label: null, loading: true, resolved: false }
    );
    let p = inflight.get(cacheKey);
    if (!p) {
      p = resolveOnce(institutionId, typeInput)
        .then((r) => {
          cache.set(cacheKey, r);
          return r;
        })
        .finally(() => {
          inflight.delete(cacheKey);
        });
      inflight.set(cacheKey, p);
    }
    p.then((r) => {
      if (!cancelled) setResult(r);
    }).catch(() => {
      // Resolution failure leaves resolved=false: surfaces keep their
      // loading/neutral state rather than inventing a locked state.
      if (!cancelled) {
        setResult({ modules: [], prices: {}, gate: null, tier: null, label: null, loading: false, resolved: false });
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey]);

  return result;
}
