/**
 * Zambia national systems adapter layer — SmartCare (MoH EHR),
 * NHIMA (National Health Insurance), Smart Zambia (government ICT).
 *
 * HONESTY CONTRACT (CEO production bar, 2026-12-15):
 * - No live connection to SmartCare, NHIMA or Smart Zambia exists today.
 *   There is no public developer API/sandbox for any of the three that we
 *   have verified; access is by institutional agreement (MoU / accreditation
 *   / credentials issued by the owning authority).
 * - Every live operation therefore REFUSES with `not_connected` until BOTH
 *   (a) the feature flag is explicitly enabled AND (b) real credentials /
 *   an agreement reference are configured server-side. Nothing here fakes
 *   a submission, an eligibility answer, or a sync.
 * - What IS real today: standards-based export/mapping that a facility can
 *   use manually or hand to the authority during onboarding —
 *   FHIR R4 bundles, HL7 v2 messages, NHIMA-format claim payloads
 *   (tariff-adjudicated by src/utils/nhima.ts), and SmartCare-shaped
 *   import/export records.
 * - Never market this as "integrated with SmartCare/NHIMA" until the
 *   owning authority confirms a live connection in writing.
 */

export type NationalSystem = "smartcare" | "nhima" | "smart_zambia";

export interface NationalIntegrationConfig {
  /** Explicit opt-in per system. Default: all false. */
  enabled: Partial<Record<NationalSystem, boolean>>;
  /**
   * Agreement / accreditation reference issued by the owning authority
   * (e.g. NHIMA provider accreditation no., MoH MoU reference).
   * Presence is checked, the value is never sent from the client.
   */
  agreementReference?: Partial<Record<NationalSystem, string>>;
  /** Server-side endpoint base URL, once issued by the authority. */
  endpoint?: Partial<Record<NationalSystem, string>>;
}

export interface NotConnectedResult {
  ok: false;
  code: "not_connected";
  system: NationalSystem;
  /** Plain-language, in-app safe explanation. */
  message: string;
  /** What must happen before this can go live. */
  required: string[];
}

export type AdapterResult<T> = { ok: true; data: T } | NotConnectedResult;

const REQUIRED: Record<NationalSystem, string[]> = {
  smartcare: [
    "Written agreement / MoU with the Ministry of Health (SmartCare Pro custodian)",
    "Interoperability specification + credentials issued by MoH / Smart Zambia Institute",
    "Facility onboarding onto SmartCare Pro and data-sharing approval",
  ],
  nhima: [
    "NHIMA healthcare provider accreditation for the facility",
    "eNHIMA / NHIMA MIS provider credentials issued by NHIMA",
    "Claims submission channel confirmed by NHIMA (portal, API or file)",
  ],
  smart_zambia: [
    "Engagement with Smart Zambia Institute (government ICT / hosting)",
    "Data Protection Act registration and data-sharing agreement",
    "Endpoint + credentials issued for the specific government service",
  ],
};

const LABEL: Record<NationalSystem, string> = {
  smartcare: "SmartCare",
  nhima: "NHIMA",
  smart_zambia: "Smart Zambia",
};

/**
 * Gate every live operation. Returns null when the system is genuinely
 * configured (flag on + agreement reference + endpoint), otherwise the
 * honest refusal. Callers must surface `message` plainly in-app.
 */
export function nationalSystemGate(
  system: NationalSystem,
  config: NationalIntegrationConfig = { enabled: {} },
): NotConnectedResult | null {
  const ready =
    config.enabled[system] === true &&
    Boolean(config.agreementReference?.[system]?.trim()) &&
    Boolean(config.endpoint?.[system]?.trim());
  if (ready) return null;
  return {
    ok: false,
    code: "not_connected",
    system,
    message: `${LABEL[system]} is not connected yet. Doc' O Clock can prepare the records in the standard format, but live exchange starts only after the official agreement and credentials are in place.`,
    required: REQUIRED[system],
  };
}

export interface NationalSystemStatus {
  system: NationalSystem;
  label: string;
  connected: boolean;
  /** Safe for UI badges. Never claim more than this. */
  badge: "Not connected — agreement required" | "Connected";
  required: string[];
}

export function nationalSystemStatuses(
  config: NationalIntegrationConfig = { enabled: {} },
): NationalSystemStatus[] {
  return (Object.keys(LABEL) as NationalSystem[]).map((system) => {
    const gate = nationalSystemGate(system, config);
    return {
      system,
      label: LABEL[system],
      connected: gate === null,
      badge: gate === null ? "Connected" : "Not connected — agreement required",
      required: REQUIRED[system],
    };
  });
}

/** Canonical patient identity used across all three adapters. */
export interface CanonicalPatient {
  /** Doc' O Clock internal id. */
  id: string;
  givenName: string;
  familyName: string;
  dateOfBirth?: string; // YYYY-MM-DD
  gender?: "male" | "female" | "other" | "unknown";
  phone?: string;
  /** National Registration Card number, when the patient provided it. */
  nrc?: string;
  /** NHIMA member number, when known. */
  nhimaMemberNumber?: string;
  /** SmartCare patient identifier, once MoH issues/confirm one. */
  smartCareId?: string;
}

export interface CanonicalEncounter {
  id: string;
  patientId: string;
  facilityName: string;
  facilityCode?: string;
  startedAt: string; // ISO datetime
  type: "outpatient" | "inpatient" | "emergency" | "teleconsultation";
  diagnoses?: { code?: string; system?: string; display: string }[];
  practitionerName?: string;
}

export * from "./fhir";
export * from "./hl7";
export * from "./smartcare";
export * from "./nhima-adapter";
export * from "./smart-zambia";
