/**
 * SmartCare (Ministry of Health national EHR, "SmartCare Pro") adapter.
 *
 * Reality: SmartCare Pro is owned/custodied by MoH, with Smart Zambia
 * Institute technical support and Infratel hosting (CIDRZ, Nov 2026).
 * No public developer API or sandbox is published; third-party exchange
 * is by MoH agreement and issued specification/credentials.
 *
 * Real today: bidirectional record MAPPING (export shape + import
 * validation) so onboarding is a transport exercise, not a remodel.
 * Live sync refuses until the gate in index.ts passes.
 */
import {
  nationalSystemGate,
  type AdapterResult,
  type CanonicalEncounter,
  type CanonicalPatient,
  type NationalIntegrationConfig,
} from "./index";

/** Flat record shape for file-based exchange / onboarding review. */
export interface SmartCareExchangeRecord {
  smartcare_patient_id: string | null;
  nrc: string | null;
  nhima_member_number: string | null;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  sex: "M" | "F" | "U";
  phone: string | null;
  facility_name: string;
  encounter_id: string;
  encounter_datetime: string;
  encounter_type: CanonicalEncounter["type"];
  diagnoses: string[];
  source_system: "dococlock";
}

export function toSmartCareRecord(
  patient: CanonicalPatient,
  encounter: CanonicalEncounter,
): SmartCareExchangeRecord {
  return {
    smartcare_patient_id: patient.smartCareId ?? null,
    nrc: patient.nrc ?? null,
    nhima_member_number: patient.nhimaMemberNumber ?? null,
    first_name: patient.givenName,
    last_name: patient.familyName,
    date_of_birth: patient.dateOfBirth ?? null,
    sex: patient.gender === "male" ? "M" : patient.gender === "female" ? "F" : "U",
    phone: patient.phone ?? null,
    facility_name: encounter.facilityName,
    encounter_id: encounter.id,
    encounter_datetime: encounter.startedAt,
    encounter_type: encounter.type,
    diagnoses: (encounter.diagnoses ?? []).map((d) =>
      d.code ? `${d.code} ${d.display}` : d.display,
    ),
    source_system: "dococlock",
  };
}

export interface SmartCareImportResult {
  patient: CanonicalPatient;
  warnings: string[];
}

/**
 * Validate + map an inbound SmartCare-shaped record. Never auto-creates
 * or merges a patient: caller must match on NRC/SmartCare id and confirm.
 */
export function fromSmartCareRecord(
  raw: Record<string, unknown>,
): AdapterResult<SmartCareImportResult> | { ok: false; code: "invalid_record"; message: string } {
  const str = (k: string) =>
    typeof raw[k] === "string" && (raw[k] as string).trim()
      ? (raw[k] as string).trim()
      : undefined;
  const first = str("first_name");
  const last = str("last_name");
  if (!first || !last) {
    return {
      ok: false,
      code: "invalid_record",
      message: "Record is missing the patient name and cannot be imported safely.",
    };
  }
  const warnings: string[] = [];
  if (!str("nrc") && !str("smartcare_patient_id")) {
    warnings.push(
      "No NRC or SmartCare patient id — identity match must be confirmed manually before merging.",
    );
  }
  const sex = str("sex")?.toUpperCase();
  return {
    ok: true,
    data: {
      warnings,
      patient: {
        id: str("smartcare_patient_id") ?? `smartcare-import-${Date.now()}`,
        givenName: first,
        familyName: last,
        dateOfBirth: str("date_of_birth"),
        gender: sex === "M" ? "male" : sex === "F" ? "female" : "unknown",
        phone: str("phone"),
        nrc: str("nrc"),
        nhimaMemberNumber: str("nhima_member_number"),
        smartCareId: str("smartcare_patient_id"),
      },
    },
  };
}

/** Live push to SmartCare. Refuses honestly until MoH agreement + credentials. */
export function pushToSmartCare(
  _record: SmartCareExchangeRecord,
  config: NationalIntegrationConfig = { enabled: {} },
): AdapterResult<never> {
  const gate = nationalSystemGate("smartcare", config);
  if (gate) return gate;
  // Gate passed means agreement+endpoint configured server-side. Transport
  // must be implemented against the MoH-issued specification at that point;
  // refuse rather than guess a wire format.
  return {
    ok: false,
    code: "not_connected",
    system: "smartcare",
    message:
      "SmartCare agreement is configured, but the MoH-issued exchange specification must be implemented and certified before live records move.",
    required: ["Implement transport against the MoH-issued SmartCare specification"],
  };
}
