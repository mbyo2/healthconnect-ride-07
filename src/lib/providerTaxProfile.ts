// Provider tax profile — OPTIONAL ZRA Smart Invoice detail
// capture for individual providers (CEO order 2026-12-03).
//
// Smart Invoice is institution-only today; this captures, in
// advance, the detail set the ZRA device flow would need for a
// provider (mirroring the institution connection record, which
// comes from the ZRA VSDC API Spec's device initialisation:
// a taxpayer is identified by TPIN + branch (BHF ID), ZRA holds
// the registered taxpayer name, and the connection adds legal
// business name + authorised contacts) so everything is on file
// if provider invoicing is ever switched on. Nothing here gates
// or blocks any provider function.
//
// The TPIN is sensitive: it is stored server-side under
// owner-only RLS, shown only masked, and never logged.

export interface ProviderTaxProfile {
  provider_id?: string;
  tpin?: string | null;
  legal_business_name?: string | null;
  taxpayer_type?: string | null;
  business_address?: string | null;
  phone?: string | null;
  email?: string | null;
  zra_branch?: string | null;
  controller_preference?: string | null;
  environment_preference?: string | null;
}

/** Fields that must all be present for the profile to count as
 *  complete — the core set a ZRA device registration + invoicing
 *  flow needs. (ZRA branch is captured but not required: it is
 *  confirmed by ZRA at device application time.) */
export const PROVIDER_TAX_REQUIRED_FIELDS: {
  key: keyof ProviderTaxProfile;
  label: string;
}[] = [
  { key: "tpin", label: "TPIN" },
  { key: "legal_business_name", label: "Registered business / trading name" },
  { key: "taxpayer_type", label: "Taxpayer type" },
  { key: "business_address", label: "Business address" },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
];

export const TAXPAYER_TYPES: { value: string; label: string }[] = [
  { value: "individual", label: "Individual" },
  { value: "sole_trader", label: "Sole trader" },
  { value: "limited_company", label: "Limited company" },
  { value: "partnership", label: "Partnership" },
  { value: "other", label: "Other" },
];

function present(value: unknown): boolean {
  return typeof value === "string" ? value.trim().length > 0 : Boolean(value);
}

/** The required fields still missing from a profile (empty list =
 *  complete). A malformed TPIN counts as missing. */
export function missingProviderTaxFields(
  profile: ProviderTaxProfile | null | undefined,
): { key: keyof ProviderTaxProfile; label: string }[] {
  if (!profile) return [...PROVIDER_TAX_REQUIRED_FIELDS];
  return PROVIDER_TAX_REQUIRED_FIELDS.filter(({ key }) => {
    const value = profile[key];
    if (key === "tpin") {
      return !(typeof value === "string" && /^\d{10}$/.test(value.trim()));
    }
    return !present(value);
  });
}

export function isProviderTaxProfileComplete(
  profile: ProviderTaxProfile | null | undefined,
): boolean {
  return missingProviderTaxFields(profile).length === 0;
}

/** Mask a TPIN for display: only the last 3 digits ever show. */
export function maskTpin(tpin: string | null | undefined): string {
  const digits = String(tpin || "").trim();
  if (!digits) return "";
  if (digits.length <= 3) return "•".repeat(digits.length);
  return `${"•".repeat(digits.length - 3)}${digits.slice(-3)}`;
}
