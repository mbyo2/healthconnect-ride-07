import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");

/**
 * Regression guards for the 2026-12-02 NHIMA UI diagnosis:
 * the claims panel existed only inside BillingStaffWorkflow (reachable
 * solely with the billing_staff app role), so institution admins working
 * from InstitutionDashboard had no path to it; and the profile-setup gate
 * hard-gated EVERY role, bouncing staff into patient onboarding while
 * deep links bypassed it entirely.
 */
describe("NHIMA claims panel · reachable from the institution dashboard", () => {
  const dashboard = readSrc("src/pages/InstitutionDashboard.tsx");

  it("is imported by InstitutionDashboard", () => {
    expect(dashboard).toContain(
      'import { NhimaClaimsPanel } from "@/components/billing/NhimaClaimsPanel"'
    );
  });

  it("is mounted inside the Revenue Cycle & Insurance (rcm) tab", () => {
    const rcmAt = dashboard.indexOf('activeTab === "rcm"');
    const panelAt = dashboard.indexOf("<NhimaClaimsPanel />");
    expect(rcmAt).toBeGreaterThan(-1);
    expect(panelAt).toBeGreaterThan(rcmAt);
  });

  it("stays mounted in the billing-staff workflow too", () => {
    const workflow = readSrc("src/components/workflows/BillingStaffWorkflow.tsx");
    expect(workflow).toContain("<NhimaClaimsPanel />");
    expect(workflow).toContain('value="nhima"');
  });
});

describe("Onboarding gate · workspace roles are not hard-gated", () => {
  const app = readSrc("src/App.tsx");
  // The decision itself moved to src/lib/onboardingGate.ts in the
  // round-2 fix (unit-tested in nhima-round2-fixes.test.ts); App
  // delegates to it with the resolved-roles contract.
  const gate = readSrc("src/lib/onboardingGate.ts");

  it("exempts any user holding a non-patient role", () => {
    expect(gate).toContain("availableRoles.some((r) => r !== \"patient\")");
  });

  it("does not gate while roles are still loading or unresolved", () => {
    expect(gate).toContain("if (input.rolesLoading || !input.rolesResolved) return false;");
  });

  it("still keys the gate on the profile-completion flag", () => {
    expect(gate).toContain("input.isProfileComplete !== false");
  });

  it("App delegates to the gate helper", () => {
    expect(app).toContain("shouldGateToOnboarding({");
  });
});
