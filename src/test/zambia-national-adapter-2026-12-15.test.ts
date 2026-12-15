import { describe, it, expect } from "vitest";
import {
  buildAggregateReport,
  buildFhirBundle,
  buildHl7Adt,
  buildNhimaClaimPayload,
  checkNhimaEligibility,
  fromSmartCareRecord,
  nationalSystemStatuses,
  pushToSmartCare,
  submitAggregateReport,
  submitNhimaClaim,
  toSmartCareRecord,
  type CanonicalEncounter,
  type CanonicalPatient,
} from "@/integrations/zambia-national";

const patient: CanonicalPatient = {
  id: "pat-1",
  givenName: "Chanda",
  familyName: "Mwila",
  dateOfBirth: "1990-05-01",
  gender: "female",
  phone: "+260970000000",
  nrc: "123456/78/1",
  nhimaMemberNumber: "NHIMA-001",
};
const encounter: CanonicalEncounter = {
  id: "enc-1",
  patientId: "pat-1",
  facilityName: "Test Clinic",
  startedAt: "2026-12-15T08:00:00Z",
  type: "outpatient",
  diagnoses: [{ code: "J06.9", display: "Upper respiratory infection" }],
};

describe("Zambia national adapter — honesty gate", () => {
  it("all three systems report not connected by default", () => {
    const statuses = nationalSystemStatuses();
    expect(statuses).toHaveLength(3);
    for (const s of statuses) {
      expect(s.connected).toBe(false);
      expect(s.badge).toContain("Not connected");
    }
  });

  it("live operations refuse without agreement + endpoint", () => {
    const record = toSmartCareRecord(patient, encounter);
    expect(pushToSmartCare(record).ok).toBe(false);
    expect(checkNhimaEligibility("NHIMA-001").ok).toBe(false);
    const payload = buildNhimaClaimPayload({
      patient,
      encounter,
      lines: [{ category: "consultation", description: "OPD", amount: 200 }],
    });
    expect(submitNhimaClaim(payload).ok).toBe(false);
    expect(submitAggregateReport(buildAggregateReport("Test Clinic", [encounter])).ok).toBe(false);
    // Flag alone is not enough.
    expect(
      checkNhimaEligibility("NHIMA-001", { enabled: { nhima: true } }).ok,
    ).toBe(false);
  });
});

describe("standards export (real today)", () => {
  it("builds FHIR bundle with Patient, Coverage, Encounter and honest tag", () => {
    const bundle = buildFhirBundle(patient, [encounter]) as any;
    const types = bundle.entry.map((e: any) => e.resource.resourceType);
    expect(types).toEqual(["Patient", "Coverage", "Encounter"]);
    expect(JSON.stringify(bundle)).toContain("Not submitted");
    const ids = bundle.entry[0].resource.identifier.map((i: any) => i.system);
    expect(ids).toContain("urn:zm:nrc");
    expect(ids).toContain("urn:zm:nhima:member");
  });

  it("builds HL7 ADT with escaped identifiers", () => {
    const msg = buildHl7Adt(patient, encounter);
    expect(msg).toContain("ADT^A04");
    expect(msg).toContain("Mwila^Chanda");
    expect(msg).toContain("123456/78/1^^^ZM-NRC^NI");
    expect(msg).toContain("DG1|1||J06.9^Upper respiratory infection^ICD10");
  });

  it("SmartCare mapping round-trips and warns without identity anchors", () => {
    const record = toSmartCareRecord(patient, encounter);
    expect(record.source_system).toBe("dococlock");
    const back = fromSmartCareRecord(record as unknown as Record<string, unknown>);
    expect(back.ok).toBe(true);
    if (back.ok) expect(back.data.patient.nrc).toBe("123456/78/1");
    const anonymous = fromSmartCareRecord({ first_name: "A", last_name: "B" });
    expect(anonymous.ok).toBe(true);
    if (anonymous.ok) expect(anonymous.data.warnings.length).toBeGreaterThan(0);
    expect(fromSmartCareRecord({}).ok).toBe(false);
  });

  it("NHIMA payload is tariff-adjudicated and marked not submitted", () => {
    const payload = buildNhimaClaimPayload({
      patient,
      encounter,
      lines: [
        { category: "consultation", description: "OPD consult", amount: 500 },
        { category: "drugs", description: "Medication", amount: 100 },
      ],
    });
    expect(payload.status).toBe("prepared_not_submitted");
    expect(payload.totals.claimed).toBe(600);
    expect(payload.totals.tariffAllowed).toBe(300); // 200 cap + 100
    expect(payload.warnings.join(" ")).toContain("accreditation");
  });

  it("aggregate report carries counts only, no patient identifiers", () => {
    const report = buildAggregateReport("Test Clinic", [encounter]);
    expect(report.totalEncounters).toBe(1);
    expect(JSON.stringify(report)).not.toContain("Mwila");
    expect(JSON.stringify(report)).not.toContain("123456");
  });
});
