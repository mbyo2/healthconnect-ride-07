/**
 * Smart Zambia Institute adapter (government ICT, technical support and
 * hosting partner for national systems incl. SmartCare Pro).
 *
 * Real today: de-identified aggregate reporting export (counts only, no
 * patient identifiers) suitable for MoH/Smart Zambia programme reporting
 * discussions. Live government-service exchange refuses until engagement,
 * Data Protection Act registration and issued credentials.
 */
import {
  nationalSystemGate,
  type AdapterResult,
  type CanonicalEncounter,
  type NationalIntegrationConfig,
} from "./index";

export interface AggregateReport {
  format: "zm-aggregate-v1";
  status: "prepared_not_submitted";
  facilityName: string;
  periodStart: string;
  periodEnd: string;
  totalEncounters: number;
  byType: Record<string, number>;
  /** Diagnosis display counts only — no patient-level data. */
  diagnosisCounts: Record<string, number>;
  generatedAt: string;
}

export function buildAggregateReport(
  facilityName: string,
  encounters: CanonicalEncounter[],
): AggregateReport {
  const byType: Record<string, number> = {};
  const diagnosisCounts: Record<string, number> = {};
  let start = "";
  let end = "";
  for (const e of encounters) {
    byType[e.type] = (byType[e.type] ?? 0) + 1;
    for (const d of e.diagnoses ?? []) {
      const key = d.code ? `${d.code} ${d.display}` : d.display;
      diagnosisCounts[key] = (diagnosisCounts[key] ?? 0) + 1;
    }
    if (!start || e.startedAt < start) start = e.startedAt;
    if (!end || e.startedAt > end) end = e.startedAt;
  }
  return {
    format: "zm-aggregate-v1",
    status: "prepared_not_submitted",
    facilityName,
    periodStart: start,
    periodEnd: end,
    totalEncounters: encounters.length,
    byType,
    diagnosisCounts,
    generatedAt: new Date().toISOString(),
  };
}

export function submitAggregateReport(
  _report: AggregateReport,
  config: NationalIntegrationConfig = { enabled: {} },
): AdapterResult<never> {
  const gate = nationalSystemGate("smart_zambia", config);
  if (gate) return gate;
  return {
    ok: false,
    code: "not_connected",
    system: "smart_zambia",
    message:
      "Smart Zambia engagement is configured, but reporting transport must be implemented against the issued specification before live submission.",
    required: ["Implement reporting transport against the Smart Zambia-issued specification"],
  };
}
