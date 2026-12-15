/**
 * HL7 v2 message generation (ADT^A04 register patient, ADT^A08 update).
 * For facilities/authorities that still exchange HL7 v2. Export only —
 * no MLLP transport is opened and nothing is sent anywhere.
 */
import type { CanonicalEncounter, CanonicalPatient } from "./index";

function esc(value: string): string {
  return value
    .replace(/\\/g, "\\E\\")
    .replace(/\|/g, "\\F\\")
    .replace(/\^/g, "\\S\\")
    .replace(/&/g, "\\T\\")
    .replace(/~/g, "\\R\\")
    .replace(/[\r\n]/g, " ");
}

function hl7Date(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`
  );
}

export function buildHl7Adt(
  patient: CanonicalPatient,
  encounter: CanonicalEncounter,
  event: "A04" | "A08" = "A04",
): string {
  const now = hl7Date(new Date().toISOString());
  const ids = [
    `${esc(patient.id)}^^^DOCOCLOCK^PI`,
    ...(patient.nrc ? [`${esc(patient.nrc)}^^^ZM-NRC^NI`] : []),
    ...(patient.nhimaMemberNumber
      ? [`${esc(patient.nhimaMemberNumber)}^^^NHIMA^MB`]
      : []),
    ...(patient.smartCareId
      ? [`${esc(patient.smartCareId)}^^^SMARTCARE^PI`]
      : []),
  ].join("~");
  const gender =
    patient.gender === "male" ? "M" : patient.gender === "female" ? "F" : "U";
  const dob = patient.dateOfBirth ? patient.dateOfBirth.replace(/-/g, "") : "";
  const patientClass =
    encounter.type === "inpatient" ? "I" : encounter.type === "emergency" ? "E" : "O";
  const segments = [
    `MSH|^~\\&|DOCOCLOCK|${esc(encounter.facilityName)}|SMARTCARE|MOH-ZM|${now}||ADT^${event}|${esc(encounter.id)}|P|2.5.1`,
    `EVN|${event}|${now}`,
    `PID|1||${ids}||${esc(patient.familyName)}^${esc(patient.givenName)}||${dob}|${gender}|||^^^ZM|||||${patient.phone ? esc(patient.phone) : ""}`,
    `PV1|1|${patientClass}|${esc(encounter.facilityName)}||||${encounter.practitionerName ? esc(encounter.practitionerName) : ""}|||||||||||${esc(encounter.id)}|||||||||||||||||||||||||${hl7Date(encounter.startedAt)}`,
  ];
  (encounter.diagnoses ?? []).forEach((d, i) => {
    segments.push(
      `DG1|${i + 1}||${d.code ? esc(d.code) : ""}^${esc(d.display)}^${d.system ? esc(d.system) : "ICD10"}|${esc(d.display)}`,
    );
  });
  return segments.join("\r");
}
