import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { shouldGateToOnboarding } from "@/lib/onboardingGate";
import {
  remittancePreviewOutstanding,
  validateRemittanceInput,
  type ClaimLike,
} from "@/lib/nhimaClaims";

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");

/**
 * Round-2 regression guards (rendered retest 2026-12-02):
 *  1. A multi-role staff user with an incomplete patient profile was
 *     STILL bounced to /onboarding on first landing — the roles fetch
 *     degraded to a fabricated patient-only set on timeout/error and
 *     the App gate trusted it once loading flipped false.
 *  2. Record-remittance with a blank reference appeared to silently
 *     do nothing, and the "still owed" preview ignored the typed amount.
 *  3. The RCM "Total Billed" card used a $ icon for ZMW values, and
 *     the pipeline did not refresh after panel mutations.
 */
describe("Onboarding gate · resolved-roles contract", () => {
  const staffRoles = ["patient", "institution_admin", "institution_staff", "billing_staff"];

  it("multi-role staff + incomplete profile + resolved roles → NOT gated", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: false,
        rolesLoading: false,
        rolesResolved: true,
        availableRoles: staffRoles,
      }),
    ).toBe(false);
  });

  it("multi-role staff + incomplete profile + roles still loading → NOT gated", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: false,
        rolesLoading: true,
        rolesResolved: false,
        availableRoles: [],
      }),
    ).toBe(false);
  });

  it("multi-role staff + incomplete profile + roles fetch FAILED (unresolved) → NOT gated", () => {
    // The exact round-2 failure: loading finished, fetch had failed,
    // role set empty/unknown. Unknown must never read as patient-only.
    expect(
      shouldGateToOnboarding({
        isProfileComplete: false,
        rolesLoading: false,
        rolesResolved: false,
        availableRoles: [],
      }),
    ).toBe(false);
  });

  it("CONTROL: patient-only + incomplete profile + resolved roles → gated", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: false,
        rolesLoading: false,
        rolesResolved: true,
        availableRoles: ["patient"],
      }),
    ).toBe(true);
  });

  it("patient-only + incomplete + still loading → NOT gated yet", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: false,
        rolesLoading: true,
        rolesResolved: false,
        availableRoles: [],
      }),
    ).toBe(false);
  });

  it("complete profile → never gated, whatever the roles", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: true,
        rolesLoading: false,
        rolesResolved: true,
        availableRoles: ["patient"],
      }),
    ).toBe(false);
  });

  it("profile not loaded yet → never gated", () => {
    expect(
      shouldGateToOnboarding({
        isProfileComplete: undefined,
        rolesLoading: false,
        rolesResolved: true,
        availableRoles: ["patient"],
      }),
    ).toBe(false);
  });
});

describe("Roles context · never fabricates patient roles on failure", () => {
  const ctx = readSrc("src/context/UserRolesContext.tsx");

  it("exposes rolesResolved and only settles roles on a successful fetch", () => {
    expect(ctx).toContain("rolesResolved");
    expect(ctx).toContain("setRolesResolved(true)");
  });

  it("has no patient-fabrication fallback left", () => {
    expect(ctx).not.toContain("falling back to patient role");
    expect(ctx).not.toContain("setAvailableRoles(['patient'])");
    expect(ctx).not.toContain("Degraded-mode fallback is the baseline 'patient'");
  });

  it("retries the roles fetch before giving up", () => {
    expect(ctx).toContain("MAX_ATTEMPTS = 3");
  });

  it("App gate goes through shouldGateToOnboarding with rolesResolved", () => {
    const app = readSrc("src/App.tsx");
    expect(app).toContain("shouldGateToOnboarding({");
    expect(app).toContain("rolesResolved,");
  });

  it("RoleRedirect never navigates on an unresolved role set", () => {
    const rr = readSrc("src/components/auth/RoleRedirect.tsx");
    expect(rr).toContain("if (loading || !rolesResolved) return;");
    expect(rr).toContain("We couldn't load your dashboard");
  });

  it("RouteGuard waits for resolved roles for signed-in users", () => {
    const rg = readSrc("src/components/auth/RouteGuard.tsx");
    expect(rg).toContain("(user && !rolesResolved)");
  });

  it("global error handler does not toast timeout-class failures", () => {
    const geh = readSrc("src/components/ui/global-error-handler.tsx");
    expect(geh).toContain("isTimeoutLike");
  });
});

describe("Remittance · validation and live preview", () => {
  const claim: ClaimLike = {
    status: "acknowledged",
    claim_amount: 400,
    approved_amount: null,
    paid_amount: 0,
  };

  it("blank reference is refused in plain language before any server call", () => {
    expect(validateRemittanceInput({ amount: "400", reference: "" })).toContain(
      "remittance advice reference",
    );
    expect(validateRemittanceInput({ amount: "400", reference: "   " })).toContain(
      "remittance advice reference",
    );
  });

  it("blank or non-positive amount is refused", () => {
    expect(validateRemittanceInput({ amount: "", reference: "NHIMA-REM-1" })).toContain(
      "amount",
    );
    expect(validateRemittanceInput({ amount: "0", reference: "NHIMA-REM-1" })).toContain(
      "amount",
    );
  });

  it("valid input passes", () => {
    expect(validateRemittanceInput({ amount: "400", reference: "NHIMA-REM-1" })).toBeNull();
  });

  it("preview subtracts the typed amount from what is still owed", () => {
    expect(remittancePreviewOutstanding(claim, "400")).toBe(0);
    expect(remittancePreviewOutstanding(claim, "200")).toBe(200);
    expect(remittancePreviewOutstanding(claim, "")).toBe(400);
    expect(remittancePreviewOutstanding(claim, "999")).toBe(0);
  });

  it("panel wires validation, the required marker and the live preview", () => {
    const panel = readSrc("src/components/billing/NhimaClaimsPanel.tsx");
    expect(panel).toContain("validateRemittanceInput(remit)");
    expect(panel).toContain("Remittance advice reference (required)");
    expect(panel).toContain("remittancePreviewOutstanding(selected, remit.amount)");
    expect(panel).toContain('role="alert"');
  });
});

describe("Claims UI · currency, codes visibility, state-aware copy, sync", () => {
  it("RCM Total Billed no longer uses a dollar icon", () => {
    const rcm = readSrc("src/components/rcm/AdvancedRevenueCycle.tsx");
    expect(rcm).not.toContain("DollarSign");
    expect(rcm).toContain("Total Billed (ZMW)");
  });

  it("RCM pipeline refetches when the NHIMA panel changes a claim", () => {
    const rcm = readSrc("src/components/rcm/AdvancedRevenueCycle.tsx");
    expect(rcm).toContain("NHIMA_CLAIMS_CHANGED_EVENT");
    expect(rcm).toContain("addEventListener(NHIMA_CLAIMS_CHANGED_EVENT");
  });

  it("panel announces claim changes and listens for pipeline changes", () => {
    const panel = readSrc("src/components/billing/NhimaClaimsPanel.tsx");
    expect(panel).toContain("announceClaimChange()");
    expect(panel).toContain("addEventListener(NHIMA_CLAIMS_CHANGED_EVENT");
  });

  it("diagnosis codes render on the detail for settled claims too", () => {
    const panel = readSrc("src/components/billing/NhimaClaimsPanel.tsx");
    expect(panel).toContain("The codes this claim was submitted with.");
  });

  it("facility copy is state-aware while the workspace link resolves", () => {
    const panel = readSrc("src/components/billing/NhimaClaimsPanel.tsx");
    expect(panel).toContain("affiliationLoading");
    expect(panel).toContain("Loading your facility's");
    expect(panel).not.toContain("NHIMA claims appear here once your facility is linked.");
  });
});
