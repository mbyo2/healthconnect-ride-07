import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Building2, CheckCircle2, Hourglass, Ban, RotateCcw, Plus, Search, Loader2, Sparkles, CalendarClock, Gift } from "lucide-react";
import {
  getEffectiveInstitutionModules,
  getAllCharterModules,
  getModulePriceMap,
  formatModulePrice,
  setInstitutionModuleEnabled,
  clearInstitutionModuleOverride,
  grantExpiresAt,
  type EffectiveModule,
  type CharterModule,
  type ModulePrice,
  type GrantDuration,
} from "@/services/institutionModules";
import { friendlyErrorMessage } from "@/utils/friendly-error";

type Institution = { id: string; name: string; type_code: string | null; city: string | null };

/**
 * Institution Module Manager — admin / superadmin surface for the modular HMS.
 * When a hospital manager requests a module, the admin finds the institution
 * here and flips the module on. No code change, no redeploy: the institution
 * dashboard picks the entitlement up on next load.
 */
export const InstitutionModuleManager = () => {
  const [query, setQuery] = useState("");
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [tier, setTier] = useState<string | null>(null);
  const [tierLabel, setTierLabel] = useState<string | null>(null);
  const [modules, setModules] = useState<EffectiveModule[]>([]);
  const [catalog, setCatalog] = useState<CharterModule[]>([]);
  const [prices, setPrices] = useState<Record<string, ModulePrice>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [grantKey, setGrantKey] = useState("");
  const [durationPreset, setDurationPreset] = useState("none");
  const [customDays, setCustomDays] = useState("");
  const [reason, setReason] = useState("");

  /** Duration chosen in the picker, applied to Enable / Grant / Renew / Suspend. */
  const selectedDuration = (): GrantDuration => {
    switch (durationPreset) {
      case "7d": return { kind: "days", days: 7 };
      case "30d": return { kind: "days", days: 30 };
      case "90d": return { kind: "days", days: 90 };
      case "6m": return { kind: "months", months: 6 };
      case "12m": return { kind: "months", months: 12 };
      case "custom": {
        const d = parseInt(customDays, 10);
        return Number.isFinite(d) && d > 0 ? { kind: "days", days: d } : { kind: "none" };
      }
      default: return { kind: "none" };
    }
  };

  const durationText = (): string => {
    const exp = grantExpiresAt(selectedDuration());
    return exp
      ? `until ${new Date(exp).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
      : "no expiry";
  };

  const expiryText = (m: EffectiveModule): string | null => {
    if (!m.expires_at) return null;
    const exp = new Date(m.expires_at);
    const days = Math.ceil((exp.getTime() - Date.now()) / 86_400_000);
    const date = exp.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    return days > 0 ? `until ${date} · ${days} day${days === 1 ? "" : "s"} left` : `until ${date}`;
  };

  // Institution search (debounced lightly by only querying on 2+ chars).
  useEffect(() => {
    if (query.trim().length < 2) { setInstitutions([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .from("healthcare_institutions")
          .select("id, name, type_code, city")
          .ilike("name", `%${query.trim()}%`)
          .order("name")
          .limit(15);
        if (!cancelled) setInstitutions(error ? [] : (data as Institution[]));
      } catch { if (!cancelled) setInstitutions([]); }
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [query]);

  const selected = useMemo(
    () => institutions.find((i) => i.id === selectedId) || null,
    [institutions, selectedId]
  );

  const loadModules = async (instId: string, typeCode: string | null) => {
    setLoading(true);
    try {
      const [eff, all, priceMap] = await Promise.all([
        getEffectiveInstitutionModules(supabase as any, instId, typeCode),
        getAllCharterModules(supabase as any),
        getModulePriceMap(supabase as any).catch(() => ({} as Record<string, ModulePrice>)),
      ]);
      setTier(eff.tier);
      setTierLabel(eff.label);
      setModules(eff.modules);
      setCatalog(all);
      setPrices(priceMap);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to load modules"));
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  const pickInstitution = (inst: Institution) => {
    setSelectedId(inst.id);
    setQuery(inst.name);
    setInstitutions([inst]);
    loadModules(inst.id, inst.type_code);
  };

  const toggleModule = async (m: EffectiveModule) => {
    const enable = m.effective !== "live";
    const priceLabel = formatModulePrice(prices[m.module_key]);
    setSaving(m.module_key);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const note = reason.trim() || (enable
        ? `Enabled free by platform admin${priceLabel ? ` (list price ${priceLabel} — not charged)` : ""}${tier ? ` (tier default: ${m.status})` : ""}`
        : "Suspended by platform admin");
      await setInstitutionModuleEnabled(
        supabase as any,
        selectedId,
        m.module_key,
        m.module_name,
        enable,
        user?.id || "",
        note,
        grantExpiresAt(selectedDuration())
      );
      toast.success(enable ? `“${m.module_name}” enabled free for ${selected?.name} (${durationText()})` : `“${m.module_name}” suspended for ${selected?.name}`);
      await loadModules(selectedId, selected?.type_code || null);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to update module"));
    } finally {
      setSaving(null);
    }
  };

  /** Re-apply the picked duration to an existing grant/suspension (renewal). */
  const renewModule = async (m: EffectiveModule) => {
    setSaving(m.module_key);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await setInstitutionModuleEnabled(
        supabase as any,
        selectedId,
        m.module_key,
        m.module_name,
        m.source === "admin_grant",
        user?.id || "",
        reason.trim() || "Renewed by platform admin",
        grantExpiresAt(selectedDuration())
      );
      toast.success(`“${m.module_name}” renewed for ${selected?.name} (${durationText()})`);
      await loadModules(selectedId, selected?.type_code || null);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to renew module"));
    } finally {
      setSaving(null);
    }
  };

  const resetModule = async (m: EffectiveModule) => {
    setSaving(m.module_key);
    try {
      await clearInstitutionModuleOverride(supabase as any, selectedId, m.module_key);
      toast.success(`“${m.module_name}” reset to tier default`);
      await loadModules(selectedId, selected?.type_code || null);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to reset module"));
    } finally {
      setSaving(null);
    }
  };

  const grantOffPlan = async () => {
    if (!grantKey) return;
    const meta = catalog.find((c) => c.module_key === grantKey);
    setSaving(grantKey);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await setInstitutionModuleEnabled(
        supabase as any, selectedId, grantKey, meta?.module_name || grantKey,
        true, user?.id || "", reason.trim() || "Off-plan module granted free by platform admin",
        grantExpiresAt(selectedDuration())
      );
      toast.success(`“${meta?.module_name || grantKey}” granted free to ${selected?.name} (${durationText()})`);
      setGrantKey("");
      await loadModules(selectedId, selected?.type_code || null);
    } catch (e: any) {
      toast.error(friendlyErrorMessage(e, "Failed to grant module"));
    } finally {
      setSaving(null);
    }
  };

  const liveCount = modules.filter((m) => m.effective === "live").length;
  const offPlanOptions = catalog.filter(
    (c) => !modules.some((m) => m.module_key === c.module_key)
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary-500" /> Institution Module Manager
        </h2>
        <p className="text-xs text-graphite-500 mt-1">
          Flip modules on or off per institution — e.g. when a hospital manager requests ICU, theatre,
          or insurance claims. Superadmin grants are <span className="font-semibold text-midnight">free and active immediately</span> —
          no payment, no subscription check — and can be timed (days or months); when a timed grant lapses the
          module returns to its tier default. Changes apply on the institution's next dashboard load. No code, no redeploy.
        </p>
      </div>

      {/* Institution picker */}
      <div className="relative max-w-xl">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-graphite-400" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelectedId(""); }}
          placeholder="Search institution by name…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border text-sm font-medium focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
        />
        {institutions.length > 0 && !selectedId && (
          <div className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-border bg-card shadow-lg">
            {institutions.map((i) => (
              <button
                key={i.id}
                onClick={() => pickInstitution(i)}
                className="w-full text-left px-4 py-2.5 hover:bg-primary-100 text-sm flex items-center gap-2"
              >
                <Building2 className="h-4 w-4 text-graphite-400 shrink-0" />
                <span className="font-bold truncate">{i.name}</span>
                {i.city && <span className="text-xs text-graphite-400 ml-auto shrink-0">{i.city}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedId && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <h3 className="font-semibold text-sm">{selected?.name}</h3>
            <span className="text-xs font-bold text-graphite-500">
              Tier: <span className="text-midnight">{tier || "unknown"}</span>
              {tierLabel && <span className="text-graphite-400"> · {tierLabel}</span>}
              {" · "}{liveCount} live
            </span>
          </div>

          {loading ? (
            <div className="py-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary-500" /></div>
          ) : !tier ? (
            <p className="text-sm text-warning-600 py-4">
              Could not resolve this institution's facility tier (type_code “{selected?.type_code || "—"}” has no
              institution_types match). Fix the type_code before managing modules.
            </p>
          ) : (
            <>
              {/* Grant controls: duration + reason, applied to Enable / Grant / Renew / Suspend */}
              <div className="mt-3 rounded-xl border border-border bg-canvas-mist/40 p-3">
                <p className="text-xs font-semibold flex items-center gap-1.5 mb-2">
                  <CalendarClock className="h-3.5 w-3.5" /> Grant duration &amp; reason
                </p>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={durationPreset}
                    onChange={(e) => setDurationPreset(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-border text-sm font-medium"
                    aria-label="Grant duration"
                  >
                    <option value="none">No expiry (permanent)</option>
                    <option value="7d">7 days</option>
                    <option value="30d">30 days</option>
                    <option value="90d">90 days</option>
                    <option value="6m">6 months</option>
                    <option value="12m">12 months</option>
                    <option value="custom">Custom days…</option>
                  </select>
                  {durationPreset === "custom" && (
                    <input
                      value={customDays}
                      onChange={(e) => setCustomDays(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="Days"
                      inputMode="numeric"
                      className="w-24 px-3 py-2 rounded-xl border border-border text-sm font-medium"
                      aria-label="Custom duration in days"
                    />
                  )}
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason (optional) — recorded with the grant"
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-border text-sm font-medium"
                    aria-label="Grant reason"
                  />
                </div>
                <p className="text-xs text-graphite-500 mt-2">
                  Applies to the next Enable, Grant, Renew or Suspend. Grants are free — the duration only sets when the module returns to its tier default.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3">
                {modules.map((m) => {
                  const isLive = m.effective === "live";
                  const isPlanned = m.effective === "planned";
                  const priceLabel = formatModulePrice(prices[m.module_key]);
                  return (
                    <div
                      key={m.module_key}
                      className={`rounded-xl border p-3 flex items-start gap-2.5 ${
                        isLive ? "border-success-200 bg-success-50/40" : isPlanned ? "border-border bg-canvas-mist/40" : "border-error-200 bg-error-50/40"
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {isLive ? <CheckCircle2 className="h-4 w-4 text-success-500" />
                        : isPlanned ? <Hourglass className="h-4 w-4 text-graphite-400" />
                        : <Ban className="h-4 w-4 text-error-500" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate" title={m.module_name}>{m.module_name}</p>
                        {m.source === "admin_grant" ? (
                          <>
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-[11px] font-bold">
                              <Gift className="h-3 w-3" /> Free superadmin grant
                            </span>
                            <p className="text-xs text-graphite-500 mt-1">
                              {expiryText(m) ?? "No expiry"}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs text-graphite-500">
                            {m.source === "charter" ? (isLive ? "Tier default" : "Tier default · planned")
                            : m.source === "admin_revoke" ? "Suspended by admin" : "Subscription lapsed"}
                            {m.source === "admin_revoke" && expiryText(m) && <span> · {expiryText(m)}</span>}
                            {priceLabel && <span className="ml-1 font-semibold text-primary-600">{priceLabel}</span>}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => toggleModule(m)}
                            disabled={saving === m.module_key}
                            className={`text-xs font-semibold px-3 py-1 rounded-full transition-colors ${
                              isLive ? "bg-error-100 text-error-600 hover:bg-error-200" : "bg-success-100 text-success-700 hover:bg-success-200"
                            }`}
                          >
                            {saving === m.module_key ? "…" : isLive ? "Suspend" : "Enable"}
                          </button>
                          {(m.source === "admin_grant" || m.source === "admin_revoke") && (
                            <button
                              onClick={() => renewModule(m)}
                              disabled={saving === m.module_key}
                              title="Re-apply the duration picked above (renews the grant)"
                              className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                            >
                              <CalendarClock className="h-3 w-3" /> Renew
                            </button>
                          )}
                          {m.source !== "charter" && (
                            <button
                              onClick={() => resetModule(m)}
                              disabled={saving === m.module_key}
                              title="Remove override — back to tier default"
                              className="text-xs font-bold text-graphite-500 hover:text-midnight flex items-center gap-1"
                            >
                              <RotateCcw className="h-3 w-3" /> Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Grant an off-plan module */}
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs font-semibold mb-2 flex items-center gap-1.5"><Plus className="h-3.5 w-3.5" /> Grant a module outside this tier</p>
                <div className="flex gap-2 max-w-xl">
                  <select
                    value={grantKey}
                    onChange={(e) => setGrantKey(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-border text-sm font-medium"
                  >
                    <option value="">Choose module…</option>
                    {offPlanOptions.map((c) => (
                      <option key={c.module_key} value={c.module_key}>{c.module_name} ({c.module_key})</option>
                    ))}
                  </select>
                  <Button
                    onClick={grantOffPlan}
                    disabled={!grantKey || !!saving}
                  >
                    {saving ? "…" : "Grant"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
