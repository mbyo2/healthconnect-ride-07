import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Wave 3 follow-up fixes 2026-12-01 (agent W3) — pins so a later edit cannot
// quietly reopen them:
//   (a) Vitals: health_personnel / ot_staff / ambulance_staff added to
//       can_record_vitals_for() (coordinator decision; all three carry
//       documented vitals:true in provider-access-control.ts).
//   (b) Imaging dialog copy: "Preliminary — radiographer's evaluation"
//       promised a path that 403s since W2-1 restricted imaging reports to
//       radiologists; copy is now radiologist-accurate.
//   (c) Rx INSERT residual (W2-2 flagged, W3 live-proven): a prescriber
//       could INSERT a prescription born 'filled' with zero stock movement
//       (probe row ad187ecc-…). A BEFORE INSERT trigger now forces any
//       filled/partially_filled insert back to 'pending'; the
//       direct-dispense dialog flips the row to 'filled' with an UPDATE
//       after FEFO has moved the stock (UPDATE gate permits it then).

const root = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const w3a = read("supabase/migrations/20261201_w3a_vitals_roles.sql");
const w3b = read("supabase/migrations/20261201_w3b_rx_insert_filled_gate.sql");
const imaging = read("src/components/hospital/Imaging.tsx");
const fulfillment = read("src/components/pharmacy/PrescriptionFulfillment.tsx");

describe("W3 (a) — vitals roles: health_personnel / ot_staff / ambulance_staff", () => {
  it("adds exactly the three coordinator-decided roles to can_record_vitals_for", () => {
    expect(w3a).toContain("CREATE OR REPLACE FUNCTION public.can_record_vitals_for(p_patient_id uuid)");
    expect(w3a).toContain("'health_personnel','ot_staff','ambulance_staff'");
    expect(w3a).toContain("SECURITY DEFINER");
    expect(w3a).toContain("SET search_path = public");
  });

  it("keeps the pending-appointment inclusion and the Wave-2 role list intact", () => {
    expect(w3a).toContain("'pending','scheduled','confirmed','in_progress','completed'");
    for (const role of ["dentist", "dental_therapist", "physiotherapist", "nutritionist",
      "optometrist", "community_health_worker", "medical_records_officer", "triage_staff"]) {
      expect(w3a).toContain(`'${role}'`);
    }
  });

  it("does not add any of the five documented vitals:false roles", () => {
    const roleList = w3a.slice(w3a.indexOf("ur.role = ANY"), w3a.indexOf("]::public.app_role[]"));
    for (const role of ["radiologist", "radiographer", "occupational_therapist", "psychologist", "optician"]) {
      expect(roleList).not.toContain(`'${role}'`);
    }
  });

  it("re-asserts the execute ACL (authenticated only, no anon/public)", () => {
    expect(w3a).toContain("REVOKE ALL ON FUNCTION public.can_record_vitals_for(uuid) FROM PUBLIC, anon;");
    expect(w3a).toContain("GRANT EXECUTE ON FUNCTION public.can_record_vitals_for(uuid) TO authenticated;");
  });
});

describe("W3 (b) — Imaging preliminary copy is radiologist-accurate", () => {
  it("no longer promises a radiographer's evaluation", () => {
    expect(imaging).not.toContain("radiographer's evaluation");
  });

  it("labels the preliminary option as the radiologist's evaluation", () => {
    expect(imaging).toContain("Preliminary — radiologist's evaluation, final report to follow");
  });

  it("keeps the radiologist-only final-report note", () => {
    expect(imaging).toContain("Only a radiologist of this institution can issue a final report");
  });
});

describe("W3 (c) — Rx INSERT filled gate (migration)", () => {
  it("defines a BEFORE INSERT trigger forcing filled inserts to pending", () => {
    expect(w3b).toContain("CREATE OR REPLACE FUNCTION public.gate_rx_insert_pending()");
    expect(w3b).toContain("RETURNS trigger");
    expect(w3b).toContain("SECURITY DEFINER");
    expect(w3b).toContain("SET search_path TO 'public'");
    expect(w3b).toContain("BEFORE INSERT ON public.comprehensive_prescriptions");
    expect(w3b).toContain("CREATE TRIGGER trg_gate_rx_insert_pending");
    expect(w3b).toContain("NEW.status := 'pending';");
    expect(w3b).toContain("NEW.fulfillment_status := 'pending';");
  });

  it("gates both filled and partially_filled on both status columns", () => {
    expect(w3b).toContain("NEW.status IN ('filled', 'partially_filled')");
    expect(w3b).toContain("NEW.fulfillment_status IN ('filled', 'partially_filled')");
  });

  it("does not raise on insert — the dialog flow keeps working via UPDATE", () => {
    expect(w3b).not.toContain("RAISE EXCEPTION");
  });

  it("restricts the trigger-function ACL to postgres + service_role (sibling-gate pattern)", () => {
    expect(w3b).toContain("REVOKE ALL ON FUNCTION public.gate_rx_insert_pending() FROM PUBLIC, anon, authenticated;");
    expect(w3b).toContain("GRANT EXECUTE ON FUNCTION public.gate_rx_insert_pending() TO postgres, service_role;");
  });
});

describe("W3 (c) — direct-dispense dialog flips to filled after FEFO (client)", () => {
  it("still inserts filled (trigger normalises to pending) and PATCHes to filled after the FEFO loop", () => {
    expect(fulfillment).toContain('status: "filled", // Pharmacy dispenses directly');
    const fefoIdx = fulfillment.indexOf("dispenseFEFO(institutionId");
    const patchIdx = fulfillment.indexOf('.update({ status: "filled", fulfillment_status: "filled" })');
    expect(fefoIdx).toBeGreaterThan(-1);
    expect(patchIdx).toBeGreaterThan(-1);
    expect(patchIdx).toBeGreaterThan(fefoIdx);
  });

  it("fails loudly (no silent filled) if the post-dispense flip is refused", () => {
    expect(fulfillment).toContain("Stock dispensed but the prescription could not be marked filled");
  });
});
