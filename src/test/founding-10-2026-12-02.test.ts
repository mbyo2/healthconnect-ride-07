import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  FOUNDING_CAP,
  FOUNDING_SOURCE,
  foundingCounterText,
  foundingPlacesLeft,
  nextFreeSequence,
  readApplicationSource,
  sortFoundingWall,
  type FoundingWallEntry,
} from "@/lib/founding";

// Founding 10 (CEO 2026-12-02) — honesty pins. The public counter counts
// SIGNED facilities only (recorded by a superadmin after the commercial
// agreement is signed); applications/interest never count. The wall lists
// a facility only when it signed AND consented to be named. These tests
// pin the pure helpers, the migration's guarantees, and the page copy so
// no future edit can quietly inflate the programme.

const readSrc = (p: string) => readFileSync(resolve(__dirname, "../../", p), "utf8");

const entry = (sequence: number, display_name: string): FoundingWallEntry => ({
  sequence,
  display_name,
  signed_month: "December 2026",
});

describe("founding counter — honesty at zero and beyond", () => {
  it("reads 0 of 10 at launch, with all 10 places open", () => {
    expect(FOUNDING_CAP).toBe(10);
    expect(foundingCounterText(0)).toBe("0 of 10 founding places claimed");
    expect(foundingPlacesLeft(0)).toBe(10);
  });

  it("counts signed facilities whether or not they consented to be named", () => {
    // claimed=3 with only 2 wall entries is the signed-but-not-named case:
    // the counter text is driven by claimed alone.
    expect(foundingCounterText(3)).toBe("3 of 10 founding places claimed");
    expect(foundingPlacesLeft(3)).toBe(7);
    expect(foundingCounterText(10)).toBe("10 of 10 founding places claimed");
    expect(foundingPlacesLeft(10)).toBe(0);
  });

  it("never renders a negative or fractional count", () => {
    expect(foundingCounterText(-2)).toBe("0 of 10 founding places claimed");
    expect(foundingPlacesLeft(99)).toBe(0);
  });
});

describe("founding wall ordering", () => {
  it("sorts by sequence and returns a copy", () => {
    const wall = [entry(3, "C Clinic"), entry(1, "A Hospital"), entry(2, "B Clinic")];
    const sorted = sortFoundingWall(wall);
    expect(sorted.map((w) => w.sequence)).toEqual([1, 2, 3]);
    expect(wall.map((w) => w.sequence)).toEqual([3, 1, 2]);
  });

  it("treats a missing wall as empty, never fabricated", () => {
    expect(sortFoundingWall(null)).toEqual([]);
    expect(sortFoundingWall(undefined)).toEqual([]);
  });
});

describe("sequence picker — the cap of 10", () => {
  it("assigns the lowest free sequence", () => {
    expect(nextFreeSequence([])).toBe(1);
    expect(nextFreeSequence([1, 2, 4])).toBe(3);
    expect(nextFreeSequence([2])).toBe(1);
  });

  it("refuses past the cap", () => {
    expect(nextFreeSequence([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toBeNull();
  });
});

describe("claim-flow source tag — allowlist only", () => {
  it("honours exactly ?source=founding10", () => {
    expect(readApplicationSource(new URLSearchParams("source=founding10"))).toBe(FOUNDING_SOURCE);
    expect(readApplicationSource("?source=founding10")).toBe("founding10");
  });

  it("stores nothing for missing, unknown or tampered values", () => {
    expect(readApplicationSource(new URLSearchParams(""))).toBeNull();
    expect(readApplicationSource(new URLSearchParams("source=google"))).toBeNull();
    expect(readApplicationSource(new URLSearchParams("source=Founding10"))).toBeNull();
    expect(readApplicationSource(null)).toBeNull();
    expect(readApplicationSource(undefined)).toBeNull();
  });
});

describe("migration 20261206 — database guarantees", () => {
  const sql = readSrc("supabase/migrations/20261206_founding_facilities.sql");

  it("creates the table with RLS on and no direct client access", () => {
    expect(sql).toContain("create table public.founding_facilities");
    expect(sql).toContain("alter table public.founding_facilities enable row level security");
    expect(sql).toContain("revoke all on public.founding_facilities from public, anon, authenticated");
    expect(sql).toContain("grant select, insert, update, delete on public.founding_facilities to service_role");
  });

  it("caps sequences at 1..10 with one row per institution", () => {
    expect(sql).toContain("check (sequence between 1 and 10)");
    expect(sql).toContain("institution_id uuid not null unique");
  });

  it("public wall exposes only display name, sequence and month signed", () => {
    const start = sql.indexOf("create or replace function public.get_founding_wall");
    const end = sql.indexOf("create or replace function", start + 10);
    const wallFn = sql.slice(start, end);
    expect(wallFn).toContain("'display_name'");
    expect(wallFn).toContain("'sequence'");
    expect(wallFn).toContain("'signed_month'");
    expect(wallFn).toContain("f.public_consent = true");
    expect(wallFn).not.toContain("is_founding_cohort");
    expect(wallFn).not.toContain("pilot");
    expect(wallFn).not.toContain("tier");
    expect(sql).toContain("grant execute on function public.get_founding_wall() to anon, authenticated");
  });

  it("mark/unmark/list are superadmin-gated inside the definer functions", () => {
    const gated = sql.match(/has_role\(auth\.uid\(\), 'super_admin'::app_role\)/g) || [];
    expect(gated.length).toBeGreaterThanOrEqual(4);
    expect(sql).toContain("All 10 founding places are taken.");
    expect(sql).toContain("is_founding_cohort = true");
    expect(sql).toContain("is_founding_cohort = false");
  });

  it("does NOT touch the older founding cohort cap default", () => {
    expect(sql).not.toContain("foundingCohortCap");
    expect(sql).not.toContain("platform_settings");
  });

  it("constrains the application source tag to the founding10 value", () => {
    expect(sql).toContain("add column if not exists source text");
    expect(sql).toContain("source in ('founding10')");
  });
});

describe("client wiring — routes, links and tags", () => {
  it("registers the public /founding route", () => {
    const app = readSrc("src/App.tsx");
    expect(app).toContain('path="/founding"');
    expect(app).toContain("import('@/pages/Founding')");
  });

  it("links /founding from the landing hero and the institutions section", () => {
    expect(readSrc("src/components/landing/LandingHero.tsx")).toContain('"/founding"');
    expect(readSrc("src/components/landing/LandingFeatures.tsx")).toContain('"/founding"');
  });

  it("claim CTA carries the source tag into the institution registration flow", () => {
    const page = readSrc("src/pages/Founding.tsx");
    expect(page).toContain("/institution-registration?source=founding10");
    expect(page).toContain("The first name here could be yours");
  });

  it("both institution forms read the allowlisted source; the admin list badges it", () => {
    expect(readSrc("src/components/healthcare/HealthcareInstitutionFormEnhanced.tsx")).toContain("readApplicationSource");
    expect(readSrc("src/components/healthcare/HealthcareInstitutionForm.tsx")).toContain("readApplicationSource");
    const admin = readSrc("src/components/admin/InstitutionApplications.tsx");
    expect(admin).toContain('a.source === "founding10"');
    expect(admin).toContain("Founding 10");
  });

  it("the superadmin marking UI lives in the Commercial Terms admin", () => {
    const admin = readSrc("src/components/admin/InstitutionCommercialTermsAdmin.tsx");
    expect(admin).toContain("Founding 10 — public wall");
    expect(admin).toContain("markFoundingFacility");
    expect(admin).toContain("consented to be named publicly");
  });
});

describe("copy guards — settled terms only, nothing invented", () => {
  const page = readSrc("src/pages/Founding.tsx");
  // The announcement pack lives outside the repo (in the mission folder);
  // guard it when present, never fail a bare repo checkout over it.
  const packPath = resolve(__dirname, "../../../announcement-pack.md");
  const pack = existsSync(packPath) ? readFileSync(packPath, "utf8") : null;

  it("states the settled terms figures exactly", () => {
    for (const figure of ["K350", "K2,500", "K8,500", "K22,000", "K90,500", "30-day free pilot", "50% off year one"]) {
      expect(page).toContain(figure);
    }
  });

  it("never names a payment gateway and never promises lifetime/free-forever terms", () => {
    const banned = ["lenco", "Lenco", "LENCO", "lifetime", "free forever", "free for life"];
    for (const word of banned) {
      expect(page).not.toContain(word);
      if (pack) expect(pack).not.toContain(word);
    }
  });

  it("states the consent rule and that interest is not a signing", () => {
    expect(page).toContain("only with your written consent");
    expect(page).toContain("Interest is never displayed as a signing");
  });
});
