/**
 * NHIMA adapter. Real today: NHIMA-format claim payload, tariff-adjudicated
 * by src/utils/nhima.ts, ready for the facility's accredited claiming
 * channel (eNHIMA portal today; NHIMA's integrated MIS/openIMIS platform
 * is in development with ILO/EU support, piloting with selected providers).
 *
 * NOT real today: live eligibility answers, pre-authorisation, or claim
 * submission from Doc' O Clock. Those refuse until NHIMA accreditation +
 * issued provider credentials + confirmed channel. Never tell a patient
 * "NHIMA approved/eligible" from this module.
 */
import { adjudicateNHIMAClaim } from "@/utils/nhima";
import {
  nationalSystemGate,
  type AdapterResult,
  type CanonicalEncounter,
  type CanonicalPatient,
  type NationalIntegrationConfig,
} from "./index";

export interface NhimaClaimLine {
  category: string;
  description: string;
  amount: number; // ZMW
}

export interface NhimaClaimPayload {
  format: "nhima-claim-v1";
  /** Honest status: prepared, NOT submitted. */
  status: "prepared_not_submitted";
  member: { name: string; memberNumber: string | null; nrc: string | null };
  facility: { name: string; code: string | null; accreditationNumber: string | null };
  encounter: { id: string; date: string; type: CanonicalEncounter["type"] };
  lines: NhimaClaimLine[];
  totals: { claimed: number; tariffAllowed: number; disallowed: number };
  warnings: string[];
  generatedAt: string;
}

export function buildNhimaClaimPayload(params: {
  patient: CanonicalPatient;
  encounter: CanonicalEncounter;
  lines: NhimaClaimLine[];
  facilityAccreditationNumber?: string;
  isChronicVisit?: boolean;
}): NhimaClaimPayload {
  const adj = adjudicateNHIMAClaim(params.lines, params.isChronicVisit ?? false);
  const warnings = [...adj.warnings];
  if (!params.patient.nhimaMemberNumber)
    warnings.push("NHIMA member number missing — claim cannot be submitted without it.");
  if (!params.facilityAccreditationNumber)
    warnings.push(
      "Facility NHIMA accreditation number not recorded — only accredited facilities may claim.",
    );
  return {
    format: "nhima-claim-v1",
    status: "prepared_not_submitted",
    member: {
      name: `${params.patient.givenName} ${params.patient.familyName}`,
      memberNumber: params.patient.nhimaMemberNumber ?? null,
      nrc: params.patient.nrc ?? null,
    },
    facility: {
      name: params.encounter.facilityName,
      code: params.encounter.facilityCode ?? null,
      accreditationNumber: params.facilityAccreditationNumber ?? null,
    },
    encounter: {
      id: params.encounter.id,
      date: params.encounter.startedAt,
      type: params.encounter.type,
    },
    lines: params.lines,
    totals: {
      claimed: adj.totalClaimed,
      tariffAllowed: adj.totalAllowed,
      disallowed: adj.totalDisallowed,
    },
    warnings,
    generatedAt: new Date().toISOString(),
  };
}

/** Live eligibility check. Refuses — no NHIMA eligibility API is connected. */
export function checkNhimaEligibility(
  _memberNumber: string,
  config: NationalIntegrationConfig = { enabled: {} },
): AdapterResult<never> {
  const gate = nationalSystemGate("nhima", config);
  if (gate) return gate;
  return {
    ok: false,
    code: "not_connected",
    system: "nhima",
    message:
      "NHIMA agreement is configured, but eligibility transport must be implemented against NHIMA's issued specification before live answers are shown.",
    required: ["Implement eligibility transport against the NHIMA-issued specification"],
  };
}

/** Live claim submission. Refuses — claims go through the facility's accredited channel. */
export function submitNhimaClaim(
  _payload: NhimaClaimPayload,
  config: NationalIntegrationConfig = { enabled: {} },
): AdapterResult<never> {
  const gate = nationalSystemGate("nhima", config);
  if (gate) return gate;
  return {
    ok: false,
    code: "not_connected",
    system: "nhima",
    message:
      "NHIMA agreement is configured, but claim transport must be implemented against NHIMA's issued specification before live submission.",
    required: ["Implement claim transport against the NHIMA-issued specification"],
  };
}
