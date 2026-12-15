import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// QA sweep 2026-12-15: navigation targets that matched no route in
// App.tsx (landed on the * NotFound page), plus PWA/OG assets whose
// bytes did not match their declared type/size, plus pre-PayPal-shell
// #397dff surviving in index.html/manifest (banned from css/config by
// paypal-interior-2026-11-11.test.ts but never swept from these files).

const root = resolve(__dirname, "../../");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

/** Width/height from a PNG IHDR chunk; throws if not a PNG. */
function pngSize(p: string): [number, number] {
  const buf = readFileSync(resolve(root, p));
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

describe("QA 2026-12-15 · no navigation to unrouted paths", () => {
  it("Settings reminder link goes to the real /medical-records route", () => {
    const settings = read("src/pages/Settings.tsx");
    expect(settings).not.toContain('navigate("/health-records")');
    expect(settings).toContain('navigate("/medical-records")');
    expect(read("src/App.tsx")).toContain('path="/medical-records"');
  });

  it("global-search patient/queue hits land on real routes", () => {
    const header = read("src/components/layout/Header.tsx");
    expect(header).not.toContain("navigate(`/patients/");
    expect(header).not.toContain("navigate(`/queue?");
    expect(header).toContain("navigate(`/institution/patients?patient=${hit.id}`)");
    expect(header).toContain("navigate(`/institution-dashboard?tab=queue&token=${hit.id}`)");
  });

  it("InstitutionPatients honours the ?patient= deep link", () => {
    const page = read("src/pages/InstitutionPatients.tsx");
    expect(page).toContain('searchParams.get("patient")');
  });

  it("RoleProtectedRoute waits for roles and never sends users to /unauthorized", () => {
    const guard = read("src/components/auth/RoleProtectedRoute.tsx");
    expect(guard).not.toContain("/unauthorized");
    expect(guard).toContain("rolesResolved");
    expect(guard).toContain("getRoleLandingPage(availableRoles)");
  });
});

describe("QA 2026-12-15 · icon/OG assets match their declarations", () => {
  it("logo icons are true PNGs at their declared sizes", () => {
    expect(pngSize("public/logo192.png")).toEqual([192, 192]);
    expect(pngSize("public/logo512.png")).toEqual([512, 512]);
    expect(pngSize("public/maskable_icon.png")).toEqual([512, 512]);
  });

  it("og-image is a true 1200x630 PNG as declared in index.html", () => {
    expect(pngSize("public/og-image.png")).toEqual([1200, 630]);
    const index = read("index.html");
    expect(index).toContain('property="og:image:width" content="1200"');
    expect(index).toContain('property="og:image:height" content="630"');
  });

  it("splash is a true PNG", () => {
    expect(pngSize("public/splash.png")).toEqual([720, 1280]);
  });
});

describe("QA 2026-12-15 · PayPal-shell navy in index/manifest, dark splash", () => {
  it("no #397dff left in index.html or manifest; theme is navy #003087", () => {
    const index = read("index.html");
    const manifest = read("public/manifest.json");
    expect(index).not.toContain("#397dff");
    expect(manifest).not.toContain("#397dff");
    expect(index).toContain('<meta name="theme-color" content="#003087" />');
    expect(manifest).toContain('"theme_color": "#003087"');
  });

  it("pre-JS splash respects prefers-color-scheme: dark", () => {
    const index = read("index.html");
    expect(index).toContain("@media (prefers-color-scheme: dark)");
    expect(index).not.toContain("background: #fafafa;\">");
  });

  it("512 icon link is declared once", () => {
    const matches = read("index.html").match(/sizes="512x512"/g) || [];
    expect(matches).toHaveLength(1);
  });
});
