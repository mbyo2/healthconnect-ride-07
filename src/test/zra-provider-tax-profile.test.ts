// Provider tax profile (Part B) — completeness + TPIN masking
// rules, plus source pins on the migration's security posture:
// owner-only RLS, scoped grants (never TO public), and an audit
// payload that carries field NAMES only, never values.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isProviderTaxProfileComplete,
  maskTpin,
  missingProviderTaxFields,
  type ProviderTaxProfile,
} from "@/lib/providerTaxProfile";

const FULL: ProviderTaxProfile = {
  tpin: "1002003004",
  legal_business_name: "Dr A. Mwanza Medical Services",
  taxpayer_type: "sole_trader",
  business_address: "Plot 12, Kabulonga, Lusaka",
  phone: "+260977000000",
  email: "dr.mwanza@example.zm",
  zra_branch: "Lusaka Central",
  controller_preference: "vsdc",
  environment_preference: "sandbox",
};

describe("provider tax profile completeness", () => {
  it("is complete when every required field is present", () => {
    expect(isProviderTaxProfileComplete(FULL)).toBe(true);
    expect(missingProviderTaxFields(FULL)).toHaveLength(0);
  });

  it("is incomplete with the missing fields named when one is absent", () => {
    const missing = missingProviderTaxFields({ ...FULL, business_address: "" });
    expect(missing.map((m) => m.key)).toEqual(["business_address"]);
    expect(isProviderTaxProfileComplete({ ...FULL, business_address: "" })).toBe(false);
  });

  it("treats a malformed TPIN as missing", () => {
    expect(missingProviderTaxFields({ ...FULL, tpin: "123" }).map((m) => m.key)).toContain("tpin");
  });

  it("reports every required field for a provider who has not started", () => {
    expect(missingProviderTaxFields(null)).toHaveLength(6);
    expect(isProviderTaxProfileComplete(null)).toBe(false);
    expect(isProviderTaxProfileComplete(undefined)).toBe(false);
  });

  it("does not require the ZRA branch for completeness", () => {
    expect(isProviderTaxProfileComplete({ ...FULL, zra_branch: null })).toBe(true);
  });
});

describe("TPIN masking", () => {
  it("shows only the last 3 digits", () => {
    expect(maskTpin("1002003004")).toBe("•••••••004");
    expect(maskTpin("1002003004")).not.toContain("1002003");
  });
  it("handles empty and short values without leaking", () => {
    expect(maskTpin("")).toBe("");
    expect(maskTpin(null)).toBe("");
    expect(maskTpin("12")).toBe("••");
  });
});

describe("provider tax profile migration — security pins", () => {
  const sql = readFileSync(
    resolve(__dirname, "../../supabase/migrations/20261211_provider_tax_profiles.sql"),
    "utf8",
  );

  it("enables RLS and scopes every policy to the owner", () => {
    expect(sql).toContain("ALTER TABLE public.provider_tax_profiles ENABLE ROW LEVEL SECURITY");
    expect(sql).toContain("provider_id = auth.uid()");
    // Writes additionally require a provider role.
    expect(sql).toContain("public.is_provider_user(auth.uid())");
  });

  it("never grants to public and never grants the events table for writing", () => {
    expect(sql).not.toMatch(/GRANT[^;]*TO public/i);
    expect(sql).toContain("GRANT SELECT ON public.provider_tax_profile_events TO authenticated");
    expect(sql).not.toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_tax_profile_events TO authenticated");
  });

  it("audits changed field names only — the trigger never copies values into the audit row", () => {
    const triggerBody = sql.slice(sql.indexOf("audit_provider_tax_profile"));
    expect(triggerBody).toContain("array_append(v_fields, 'tpin')");
    // The only INSERT writes provider/action/field-names/actor.
    expect(triggerBody).toContain(
      "INSERT INTO public.provider_tax_profile_events (provider_id, action, changed_fields, actor_id)",
    );
    expect(triggerBody).not.toMatch(/VALUES\s*\([^)]*NEW\.tpin/);
  });

  it("validates the TPIN format and the preference value sets in the schema", () => {
    expect(sql).toContain("tpin ~ '^\\d{10}$'");
    expect(sql).toContain("'vsdc', 'osdc'");
    expect(sql).toContain("'sandbox', 'production'");
  });
});
