/**
 * FHIR R4 export for national exchange (SmartCare / NHIMA MIS / HIE).
 * Builds a real, standards-shaped Bundle from canonical records.
 * This is file/export readiness — NOT a live connection.
 */
import type { CanonicalEncounter, CanonicalPatient } from "./index";

const NRC_SYSTEM = "urn:zm:nrc";
const NHIMA_SYSTEM = "urn:zm:nhima:member";
const SMARTCARE_SYSTEM = "urn:zm:moh:smartcare:patient";

export function patientToFhir(p: CanonicalPatient): Record<string, unknown> {
  const identifier: Record<string, unknown>[] = [
    { system: "urn:dococlock:patient", value: p.id, use: "usual" },
  ];
  if (p.nrc) identifier.push({ system: NRC_SYSTEM, value: p.nrc, use: "official" });
  if (p.nhimaMemberNumber)
    identifier.push({ system: NHIMA_SYSTEM, value: p.nhimaMemberNumber, use: "official" });
  if (p.smartCareId)
    identifier.push({ system: SMARTCARE_SYSTEM, value: p.smartCareId, use: "official" });
  return {
    resourceType: "Patient",
    id: p.id,
    active: true,
    identifier,
    name: [{ use: "official", family: p.familyName, given: [p.givenName] }],
    ...(p.phone ? { telecom: [{ system: "phone", value: p.phone, use: "mobile" }] } : {}),
    gender: p.gender ?? "unknown",
    ...(p.dateOfBirth ? { birthDate: p.dateOfBirth } : {}),
  };
}

export function encounterToFhir(e: CanonicalEncounter): Record<string, unknown> {
  const classCode =
    e.type === "inpatient" ? "IMP" : e.type === "emergency" ? "EMER" : "AMB";
  return {
    resourceType: "Encounter",
    id: e.id,
    status: "finished",
    class: {
      system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
      code: classCode,
      display: e.type,
    },
    subject: { reference: `Patient/${e.patientId}` },
    period: { start: e.startedAt },
    serviceProvider: {
      display: e.facilityName,
      ...(e.facilityCode ? { identifier: { value: e.facilityCode } } : {}),
    },
    ...(e.diagnoses?.length
      ? {
          diagnosis: e.diagnoses.map((d, i) => ({
            condition: { display: d.display },
            rank: i + 1,
            ...(d.code
              ? {
                  use: {
                    coding: [
                      {
                        system: d.system ?? "http://hl7.org/fhir/sid/icd-10",
                        code: d.code,
                        display: d.display,
                      },
                    ],
                  },
                }
              : {}),
          })),
        }
      : {}),
  };
}

/** NHIMA coverage as FHIR Coverage — member identity only, no eligibility claim. */
export function nhimaCoverageToFhir(p: CanonicalPatient): Record<string, unknown> | null {
  if (!p.nhimaMemberNumber) return null;
  return {
    resourceType: "Coverage",
    id: `nhima-${p.id}`,
    status: "active",
    type: {
      coding: [{ system: "urn:zm:nhima", code: "NHIS", display: "National Health Insurance Scheme" }],
    },
    beneficiary: { reference: `Patient/${p.id}` },
    payor: [{ display: "National Health Insurance Management Authority (NHIMA)" }],
    identifier: [{ system: NHIMA_SYSTEM, value: p.nhimaMemberNumber }],
  };
}

export function buildFhirBundle(
  patient: CanonicalPatient,
  encounters: CanonicalEncounter[] = [],
): Record<string, unknown> {
  const resources: Record<string, unknown>[] = [patientToFhir(patient)];
  const coverage = nhimaCoverageToFhir(patient);
  if (coverage) resources.push(coverage);
  for (const e of encounters) resources.push(encounterToFhir(e));
  return {
    resourceType: "Bundle",
    type: "collection",
    timestamp: new Date().toISOString(),
    meta: {
      tag: [
        {
          system: "urn:dococlock:export",
          code: "national-exchange-readiness",
          display:
            "Prepared for SmartCare/NHIMA onboarding. Not submitted — no live connection.",
        },
      ],
    },
    entry: resources.map((r) => ({
      fullUrl: `${r.resourceType}/${r.id}`,
      resource: r,
    })),
  };
}
