import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { FloatingAIChat } from "@/components/FloatingAIChat";
import { DesktopNav } from "@/components/DesktopNav";
import { useDeviceType } from "@/hooks/use-device-type";
import { CSSProperties, ReactNode, useEffect, useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { useLocation } from "react-router-dom";
import { OfflineIndicator } from "@/hooks/use-network-status";
import { OfflineBanner } from "@/components/shared/OfflineBanner";

interface MobileLayoutProps {
  children: ReactNode;
  isLoading?: boolean;
}

const STANDALONE_ROUTES = ['/landing', '/auth', '/reset-password', '/terms', '/privacy', '/pricing'];
// Prefix routes rendered full-screen (dynamic segments like /video-call/:roomId)
const STANDALONE_PREFIXES = ['/video-call'];

export const MobileLayout = ({ children, isLoading }: MobileLayoutProps) => {
  const { isDesktop } = useDeviceType();
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Standalone pages render without global chrome (full-screen call mode hides
  // Header, BottomNav and the floating AI chat during active consultations)
  const isStandalone = STANDALONE_ROUTES.includes(location.pathname) || 
    STANDALONE_PREFIXES.some(prefix => location.pathname.startsWith(prefix)) ||
    (location.pathname === '/' && !isAuthenticated);
  
  if (isStandalone) {
    return <>{children}</>;
  }

  if (isDesktop) {
    return (
      <SidebarProvider>
        {/* Desktop scroll context: page-level sticky bars (.doc-page-header)
            dock at 0 — DesktopNav is in-flow above this <main>, so the
            scrollport top already sits below the nav. (The pre-2026-11-11
            hard-coded 4.5rem dock displaced those bars over content.) */}
        <div
          className="flex flex-col min-h-screen bg-background w-full"
          style={{ "--doc-sticky-top": "0px" } as CSSProperties}
        >
          <DesktopNav />
          {/* scroll-pt: anchored/scrolled-to sections land BELOW the
              docked page header (~104px worst case), never under it
              (CEO rule 2026-11-11: sections don't hide content). */}
          <main id="main-content" className="flex-1 overflow-auto scroll-pt-[6.5rem]">
            {/* One content column for the whole signed-in product:
                1200px (max-w-content), matching the header — the
                PayPal/Stripe anatomy of a calm top bar over a single
                centred column. */}
            <div className="mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
              {children}
            </div>
          </main>
          <OfflineBanner />
          <OfflineIndicator />
          {/* Accessibility + AI launchers live in DesktopNav's action
              cluster (in-flow chrome) — no floating buttons on desktop
              either (round 2, 2026-12-03: a fixed launcher always sits
              on top of SOME content at SOME scroll position). */}
        </div>
      </SidebarProvider>
    );
  }

  return (
    // Mobile scroll context: the fixed h-16 Header overlays this <main>,
    // so page-level sticky bars dock at 0.5rem BELOW the content-box
    // origin — the effective on-screen dock is main's pt-16 (64px, the
    // header height) + 0.5rem clearance = 72px. The var must NOT carry
    // the header height itself: sticky insets resolve against the scroll
    // container's content box (below its padding), so the old 4.5rem
    // value docked bars at 136px and displaced every .doc-page-header
    // 48px DOWN over the first content row at rest (round 2, 2026-12-03:
    // the admin tab bar's Overview row clipped in half on the CEO's
    // phone; A/B-proven in the full-page harness).
    // Bottom chrome is IN FLOW below <main> (launcher row + BottomNav):
    // <main>'s box physically ends above it, so no content can ever be
    // hidden underneath it on any page — the pb-40 era of reserving
    // scroll-tail space for a floating nav is over; pb-20 is just a
    // comfortable end-of-page tail. The shell is exactly the visual
    // viewport tall (.doc-mobile-shell) so the in-flow chrome is always
    // reachable.
    <div
      className="doc-mobile-shell flex flex-col bg-background"
      style={{ "--doc-sticky-top": "0.5rem" } as CSSProperties}
    >
      <Header />
      <main
        id="main-content"
        role="main"
        className={cn(
          "flex-1 pt-16 overflow-y-auto overflow-x-hidden scroll-pt-[11rem]",
          isAuthenticated ? "pb-20" : "pb-6",
          "min-h-0"
        )}
      >
        <div className="mx-auto w-full max-w-content px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>
      {/* In-flow bottom chrome: accessibility (left) + AI chat (right)
          launchers on their own row, BottomNav beneath. Nothing here is
          position:fixed, so nothing can cover page content — the CEO's
          bar (round 2): a floating button parked over content counts as
          hidden content. */}
      <div className="relative z-40 shrink-0">
        <div className="mx-auto flex w-full max-w-content items-end justify-between px-4 sm:px-6 pt-1.5 pb-1">
          <AccessibilityMenu variant="docked" />
          {isAuthenticated ? <FloatingAIChat variant="docked" /> : <span aria-hidden="true" />}
        </div>
        {isAuthenticated && <BottomNav />}
      </div>
      <OfflineBanner />
      <OfflineIndicator />
    </div>
  );
}
