import { describe, it, expect } from "vitest";
import {
  mergeEffectiveModules,
  grantExpiresAt,
  applySubscriptionGate,
  type CharterModule,
  type EntitlementRow,
  type ModulePrice,
} from "@/services/institutionModules";
import {
  evaluateSubscriptionGate,
  type SubscriptionLike,
} from "@/services/subscriptionStatus";

/**
 * Superadmin module grants (CEO order 2026-12-03):
 *  - a superadmin grant is the FREE exception path: it is never
 *    suspended by the subscription-expiry gate;
 *  - grants/suspensions can be timed (expires_at); a lapsed override
 *    is treated as absent, so the module reverts to its normal
 *    charter/pricing state — no third state.
 */

const NOW = new Date("2026-12-03T10:00:00Z");
const PAST = "2026-12-01T10:00:00Z";
const FUTURE = "2027-01-03T10:00:00Z";

const charter: CharterModule[] = [
  { module_key: "emr", module_name: "EMR", description: null, status: "live" },
  { module_key: "radiology", module_name: "Radiology", description: null, status: "planned" },
];

const ent = (over: Partial<EntitlementRow>): EntitlementRow => ({
  institution_id: "inst-1",
  module_key: "radiology",
  module_name: "Radiology",
  is_enabled: true,
  granted_by: "admin-1",
  granted_at: "2026-12-03T09:00:00Z",
  note: null,
  expires_at: null,
  ...over,
});

const byKey = (list: ReturnType<typeof mergeEffectiveModules>) =>
  Object.fromEntries(list.map((m) => [m.module_key, m]));

describe("mergeEffectiveModules — grant expiry", () => {
  it("an unexpired grant turns a planned charter module live and carries its expiry", () => {
    const merged = mergeEffectiveModules(charter, [ent({ expires_at: FUTURE })], NOW);
    expect(byKey(merged).radiology.effective).toBe("live");
    expect(byKey(merged).radiology.source).toBe("admin_grant");
    expect(byKey(merged).radiology.expires_at).toBe(FUTURE);
  });

  it("a permanent grant (no expiry) stays live", () => {
    const merged = mergeEffectiveModules(charter, [ent({ expires_at: null })], NOW);
    expect(byKey(merged).radiology.effective).toBe("live");
    expect(byKey(merged).radiology.source).toBe("admin_grant");
  });

  it("an EXPIRED grant lapses back to the charter default (planned) — no third state", () => {
    const merged = mergeEffectiveModules(charter, [ent({ expires_at: PAST })], NOW);
    expect(byKey(merged).radiology.effective).toBe("planned");
    expect(byKey(merged).radiology.source).toBe("charter");
  });

  it("an unexpired suspension disables a live charter module; an expired one restores it", () => {
    const live = mergeEffectiveModules(
      charter,
      [ent({ module_key: "emr", module_name: "EMR", is_enabled: false, expires_at: FUTURE })],
      NOW
    );
    expect(byKey(live).emr.effective).toBe("disabled");
    expect(byKey(live).emr.source).toBe("admin_revoke");

    const lapsed = mergeEffectiveModules(
      charter,
      [ent({ module_key: "emr", module_name: "EMR", is_enabled: false, expires_at: PAST })],
      NOW
    );
    expect(byKey(lapsed).emr.effective).toBe("live");
    expect(byKey(lapsed).emr.source).toBe("charter");
  });

  it("an off-charter grant is appended live only while unexpired", () => {
    const icu = ent({ module_key: "icu", module_name: "ICU & critical care", expires_at: FUTURE });
    expect(byKey(mergeEffectiveModules(charter, [icu], NOW)).icu.effective).toBe("live");

    const expired = mergeEffectiveModules(charter, [{ ...icu, expires_at: PAST }], NOW);
    expect(byKey(expired).icu).toBeUndefined();
  });
});

describe("grantExpiresAt", () => {
  it("no duration means no expiry", () => {
    expect(grantExpiresAt({ kind: "none" }, NOW)).toBeNull();
    expect(grantExpiresAt(null, NOW)).toBeNull();
    expect(grantExpiresAt({ kind: "days", days: 0 }, NOW)).toBeNull();
  });

  it("days are exact 24h periods", () => {
    expect(grantExpiresAt({ kind: "days", days: 30 }, NOW)).toBe("2027-01-02T10:00:00.000Z");
  });

  it("months are calendar months", () => {
    expect(grantExpiresAt({ kind: "months", months: 3 }, NOW)).toBe("2027-03-03T10:00:00.000Z");
    expect(grantExpiresAt({ kind: "months", months: 12 }, NOW)).toBe("2027-12-03T10:00:00.000Z");
  });
});

describe("applySubscriptionGate — superadmin grants are exempt", () => {
  const paidPlan = { name: "Clinic Basic", target_audience: "institution", plan_type: "subscription", price_monthly: 8500, price_annual: 102000 };
  const lapsedPaid: SubscriptionLike = {
    status: "active",
    billing_cycle: "monthly",
    current_period_start: "2026-09-01T00:00:00Z",
    current_period_end: PAST,
    plan: paidPlan,
  };
  const blockingGate = evaluateSubscriptionGate(lapsedPaid, NOW);
  const prices: Record<string, ModulePrice> = {
    icu: { module_key: "icu", module_name: "ICU", price_monthly: 1500, currency: "ZMW", is_billable: true },
  };

  it("the gate still blocks (sanity: lapsed paid plan blocks paid modules)", () => {
    expect(blockingGate.blocksPaidModules).toBe(true);
  });

  it("a priced module on a FREE SUPERADMIN GRANT stays live under a blocking gate", () => {
    const granted = mergeEffectiveModules(
      charter,
      [ent({ module_key: "icu", module_name: "ICU", expires_at: FUTURE })],
      NOW
    );
    const gated = applySubscriptionGate(granted, prices, blockingGate);
    expect(byKey(gated).icu.effective).toBe("live");
    expect(byKey(gated).icu.source).toBe("admin_grant");
  });

  it("the same priced module on the normal charter basis is still suspended by the gate", () => {
    const charterWithIcu: CharterModule[] = [
      ...charter,
      { module_key: "icu", module_name: "ICU", description: null, status: "live" },
    ];
    const merged = mergeEffectiveModules(charterWithIcu, [], NOW);
    const gated = applySubscriptionGate(merged, prices, blockingGate);
    expect(byKey(gated).icu.effective).toBe("disabled");
    expect(byKey(gated).icu.source).toBe("subscription_expired");
  });
});
