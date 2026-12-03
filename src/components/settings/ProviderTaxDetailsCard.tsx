import { useCallback, useEffect, useState } from "react";
import { Landmark, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUserRoles } from "@/context/UserRolesContext";
import { ALL_CLINICIAN_ROLES } from "@/config/roleConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { friendlyErrorMessage } from "@/utils/friendly-error";
import {
  TAXPAYER_TYPES,
  isProviderTaxProfileComplete,
  maskTpin,
  missingProviderTaxFields,
  type ProviderTaxProfile,
} from "@/lib/providerTaxProfile";

/**
 * Tax / Smart Invoice details for individual providers — OPTIONAL
 * capture (CEO order 2026-12-03). Smart Invoice runs for
 * institutions only; nothing here turns provider invoicing on or
 * gates anything. The details are collected now so that if ZRA
 * Smart Invoice is ever needed for a provider, everything the
 * device registration + invoicing flow requires is already on
 * file. The TPIN is sensitive: owner-only RLS server-side, shown
 * here masked, and an unchanged TPIN is never re-sent on save.
 *
 * Rendered ONLY for clinician roles, and only once roles have
 * resolved — an unresolved roles fetch must never flash the
 * section at a patient or hide it behind a wrong "not a
 * provider" state.
 */
export const ProviderTaxDetailsCard = () => {
  const { hasRole, rolesResolved } = useUserRoles();
  const isProvider = rolesResolved && hasRole(ALL_CLINICIAN_ROLES);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<ProviderTaxProfile | null>(null);
  const [form, setForm] = useState({
    tpin: "",
    legal_business_name: "",
    taxpayer_type: "",
    business_address: "",
    phone: "",
    email: "",
    zra_branch: "",
    controller_preference: "osdc",
    environment_preference: "sandbox",
  });

  const load = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await (supabase.from("provider_tax_profiles" as any) as any)
        .select("provider_id, tpin, legal_business_name, taxpayer_type, business_address, phone, email, zra_branch, controller_preference, environment_preference")
        .eq("provider_id", user.id)
        .maybeSingle();
      if (error) throw error;
      if (data) {
        setSaved(data as ProviderTaxProfile);
        setForm((f) => ({
          ...f,
          // The TPIN field starts blank on purpose: the stored value
          // is only ever shown masked, and blank means "keep it".
          tpin: "",
          legal_business_name: data.legal_business_name || "",
          taxpayer_type: data.taxpayer_type || "",
          business_address: data.business_address || "",
          phone: data.phone || "",
          email: data.email || "",
          zra_branch: data.zra_branch || "",
          controller_preference: data.controller_preference || "osdc",
          environment_preference: data.environment_preference || "sandbox",
        }));
      }
    } catch (error) {
      console.error("Error loading provider tax profile:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isProvider) void load();
  }, [isProvider, load]);

  if (!isProvider) return null;

  const effective: ProviderTaxProfile = {
    ...saved,
    tpin: form.tpin.trim() ? form.tpin.trim() : saved?.tpin,
    legal_business_name: form.legal_business_name,
    taxpayer_type: form.taxpayer_type || null,
    business_address: form.business_address,
    phone: form.phone,
    email: form.email,
  };
  const complete = isProviderTaxProfileComplete(effective);
  const missing = missingProviderTaxFields(effective);
  const hasSavedTpin = Boolean(saved?.tpin);

  const handleSave = async () => {
    const tpin = form.tpin.trim();
    if (tpin && !/^\d{10}$/.test(tpin)) {
      toast.error("The TPIN must be exactly 10 digits.");
      return;
    }
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("not signed in");
      const payload: Record<string, unknown> = {
        provider_id: user.id,
        legal_business_name: form.legal_business_name.trim() || null,
        taxpayer_type: form.taxpayer_type || null,
        business_address: form.business_address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        zra_branch: form.zra_branch.trim() || null,
        controller_preference: form.controller_preference,
        environment_preference: form.environment_preference,
      };
      // Blank TPIN = keep the one on file (it is never sent back
      // down to be re-typed, and never displayed in full).
      if (tpin) payload.tpin = tpin;
      const { error } = await (supabase.from("provider_tax_profiles" as any) as any)
        .upsert(payload, { onConflict: "provider_id" });
      if (error) throw error;
      toast.success("Your tax details are saved.");
      await load();
    } catch (error: any) {
      toast.error(friendlyErrorMessage(error, "Your tax details could not be saved. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h2 className="font-semibold text-sm flex items-center gap-2 border-b border-border pb-3">
        <Landmark className="h-4 w-4 text-primary-500" /> Tax / Smart Invoice details
        {loading ? (
          <Badge className="bg-muted text-muted-foreground text-[10px]">Loading…</Badge>
        ) : complete ? (
          <Badge className="bg-emerald-600 text-white text-[10px]">Smart Invoice details: Complete</Badge>
        ) : saved ? (
          <Badge className="bg-warning-700 text-white text-[10px]">Smart Invoice details: Incomplete</Badge>
        ) : (
          <Badge className="bg-muted text-muted-foreground text-[10px]">Optional — not started</Badge>
        )}
      </h2>

      <div className="p-3 rounded-lg bg-muted text-xs space-y-1.5">
        <p className="font-semibold flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-primary-500" /> Optional — nothing changes today
        </p>
        <p className="text-muted-foreground">
          ZRA Smart Invoice currently runs for institutions, not individual providers, and
          filling this in does not switch anything on. It simply keeps the details ZRA would
          need already on file, so if that ever changes for you, you are ready immediately
          instead of starting the paperwork then. Skipping it blocks nothing.
        </p>
        <p className="text-muted-foreground">
          Your TPIN is stored securely, visible only to you, shown masked, and never printed
          on a receipt.
        </p>
      </div>

      {!complete && !loading && (
        <p className="text-xs text-muted-foreground" role="status">
          Still to add for a complete set: {missing.map((m) => m.label).join(", ")}.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label className="text-xs font-semibold">TPIN (Tax Payer Identification Number)</Label>
          <Input
            value={form.tpin}
            onChange={(e) => setForm({ ...form, tpin: e.target.value })}
            placeholder={hasSavedTpin ? `Current: ${maskTpin(saved?.tpin)} — blank keeps it` : "10 digits, e.g. 1001234567"}
            inputMode="numeric"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs font-semibold">Taxpayer type</Label>
          <Select value={form.taxpayer_type || "unset"} onValueChange={(v) => setForm({ ...form, taxpayer_type: v === "unset" ? "" : v })}>
            <SelectTrigger className="mt-1"><SelectValue placeholder="Choose…" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="unset">Choose…</SelectItem>
              {TAXPAYER_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label className="text-xs font-semibold">Registered business / trading name</Label>
          <Input
            value={form.legal_business_name}
            onChange={(e) => setForm({ ...form, legal_business_name: e.target.value })}
            placeholder="The name registered with ZRA for this TPIN"
            className="mt-1"
          />
        </div>
        <div className="sm:col-span-2">
          <Label className="text-xs font-semibold">Business address</Label>
          <Input
            value={form.business_address}
            onChange={(e) => setForm({ ...form, business_address: e.target.value })}
            placeholder="Plot / street, area, town"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs font-semibold">Phone</Label>
          <Input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+260…"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs font-semibold">Email</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.co.zm"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs font-semibold">ZRA branch / tax office (if you know it)</Label>
          <Input
            value={form.zra_branch}
            onChange={(e) => setForm({ ...form, zra_branch: e.target.value })}
            placeholder="e.g. Lusaka Central"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs font-semibold">Device preference, if ever needed</Label>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <Select value={form.controller_preference} onValueChange={(v) => setForm({ ...form, controller_preference: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="osdc">OSDC — hosted by ZRA</SelectItem>
                <SelectItem value="vsdc">VSDC — own server</SelectItem>
              </SelectContent>
            </Select>
            <Select value={form.environment_preference} onValueChange={(v) => setForm({ ...form, environment_preference: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sandbox">Test first</SelectItem>
                <SelectItem value="production">Production</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving || loading} className="bg-gold hover:bg-gold-deep text-gold-ink font-semibold text-xs min-h-[44px]">
        {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        Save tax details
      </Button>
    </div>
  );
};
