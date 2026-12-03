import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

// HIDDEN / CLIPPED UI — CEO screenshot 2026-12-03 (Executive Admin
// Dashboard on his phone): the admin tab track rendered as an oversized
// disc that clipped Overview/Roles/Patient Access at the screen edges,
// the floating AI button hovered mid-screen over the menu at bottom-40,
// and the Revenue tab still carried a $ icon on a Kwacha platform.
// Root causes pinned here:
//  1. A WRAPPED TabsList must never sit on the base rounded-full pill —
//     wrapped + full-pill = a disc wider than the viewport. Wrapped
//     tracks use the PharmacyPortal pattern: w-full flex-wrap on a
//     rounded-[24px] pale track, every tab visible.
//  2. Fixed grid tab lists squeeze long labels into ~64-107px cells on
//     phones; below sm they become the same wrapped rounded track.
//  3. The bottom chrome stack has ONE geometry: BottomNav (top edge
//     ~88px) → AI button bottom-right at bottom-24 → accessibility
//     button bottom-LEFT at bottom-24 → PWA banner above the stack.
//     Desktop geometry (>1024px, where no BottomNav exists) is gated
//     at min-[1025px], never sm: (tablets still have the BottomNav).
const read = (rel: string) => readFileSync(resolve(__dirname, rel), "utf8");

const admin = read("../pages/AdminDashboard.tsx");
const hospital = read("../pages/HospitalManagement.tsx");
const zra = read("../pages/ZraSmartInvoiceIntegration.tsx");
const emr = read("../components/hospital/EMRCaseSheets.tsx");
const inventoryTabs = read("../components/pharmacy/InventoryControlTabs.tsx");
const aiChat = read("../components/FloatingAIChat.tsx");
const a11y = read("../components/AccessibilityMenu.tsx");
const pwa = read("../components/PWAInstallPrompt.tsx");
const tabsBase = read("../components/ui/tabs.tsx");

describe("hidden-ui 2026-12-03: no wrapped pill discs", () => {
  it("Admin + HospitalManagement tab tracks are wrapped rounded-rectangles", () => {
    for (const page of [admin, hospital]) {
      expect(page).toContain(
        'TabsList className="flex w-full flex-wrap h-auto justify-start rounded-[24px]"'
      );
      expect(page).not.toContain("min-w-full flex-wrap");
    }
  });

  it("every other wrapped TabsList carries the rounded-[24px] track", () => {
    expect(zra).toContain("flex-wrap h-auto justify-start rounded-[24px]");
    expect(emr).toContain(
      'TabsList className="flex w-full flex-wrap h-auto justify-start rounded-[24px]"'
    );
    expect(inventoryTabs).toContain("rounded-[24px]");
  });

  it("the shared TabsList primitive stays width-capped and internally scrollable", () => {
    expect(tabsBase).toContain("max-w-full");
    expect(tabsBase).toContain("overflow-x-auto");
  });
});

describe("hidden-ui 2026-12-03: grid tab lists wrap on phones", () => {
  const recipe =
    "max-sm:flex max-sm:flex-wrap max-sm:h-auto max-sm:justify-start max-sm:rounded-[24px]";
  const files: Record<string, string> = {
    cxo: read("../components/cxo/CXOExecutiveDashboard.tsx"),
    connections: read("../components/connections/ConnectionsDashboard.tsx"),
    video: read("../components/video/VideoConsultationDashboard.tsx"),
    finance: read("../components/workflows/FinanceManagerWorkflow.tsx"),
    support: read("../components/workflows/SupportWorkflow.tsx"),
    staff: read("../components/institution/StaffManagement.tsx"),
    providerProfile: read("../pages/ProviderProfile.tsx"),
    testing: read("../pages/Testing.tsx"),
  };
  for (const [name, src] of Object.entries(files)) {
    it(`${name} grid tabs become a wrapped track below sm`, () => {
      expect(src).toContain(recipe);
    });
  }
});

describe("hidden-ui 2026-12-03: bottom chrome stack", () => {
  it("AI button docks above the BottomNav, not mid-screen", () => {
    expect(aiChat).not.toContain("right-4 bottom-40");
    expect(aiChat).toContain("right-4 bottom-24 min-[1025px]:right-6 min-[1025px]:bottom-6");
  });

  it("AI chat panel desktop geometry is gated at >1024px (tablets keep the sheet)", () => {
    expect(aiChat).toContain("min-[1025px]:bottom-8");
    expect(aiChat).not.toContain("sm:bottom-8");
  });

  it("accessibility button takes the bottom-left corner on phone/tablet", () => {
    expect(a11y).toContain("bottom-24 left-4 min-[1025px]:left-auto min-[1025px]:right-4");
    expect(a11y).not.toContain("bottom-20 right-4");
  });

  it("PWA install banner clears the whole bottom stack", () => {
    expect(pwa).toContain("bottom-[13.75rem] min-[1025px]:bottom-6");
  });
});

describe("hidden-ui 2026-12-03: no $ icons in admin/navigation chrome", () => {
  const files: Record<string, string> = {
    admin,
    bottomNav: read("../components/BottomNav.tsx"),
    desktopNav: read("../components/navigation/DesktopNavigation.tsx"),
    revenue: read("../components/admin/RevenueAnalyticsDashboard.tsx"),
    providerApps: read("../components/admin/ProviderApplications.tsx"),
  };
  for (const [name, src] of Object.entries(files)) {
    it(`${name} uses Banknote, never DollarSign`, () => {
      expect(src).not.toContain("DollarSign");
      expect(src).toContain("Banknote");
    });
  }
});
