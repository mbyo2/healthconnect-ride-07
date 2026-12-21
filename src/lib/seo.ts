/**
 * SEO canonical-host + indexability contract (2026-12-21 indexing fix).
 *
 * Canonical host is www: the apex 307-redirects to www in production, and
 * robots.txt / sitemap.xml / index.html already use www. Every runtime
 * canonical and og:url must therefore be built from SITE_URL — a canonical
 * pointing at the redirecting apex is what produced Search Console
 * "Duplicate without user-selected canonical" / "Page with redirect".
 *
 * Indexability is an allowlist, not a denylist: only the public marketing /
 * directory routes below may be indexed. Everything else — auth, register,
 * dashboards, every RouteGuard/private route, payment returns, kiosk/queue
 * displays, and unknown (NotFound) paths — is noindex, nofollow at runtime
 * (see components/RouteSeo.tsx) and disallowed in public/robots.txt.
 * Adding a new public page that should rank means adding it here, giving it
 * a self-referencing canonical, and adding it to public/sitemap.xml.
 */
export const SITE_URL = "https://www.doc0clock.online";

/** Exact public paths that may be indexed (self-canonical, in sitemap). */
export const PUBLIC_INDEXABLE_PATHS: readonly string[] = [
  "/",
  "/search",
  "/healthcare-professionals",
  "/healthcare-institutions",
  "/pricing",
  "/emergency",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/founding",
];

/**
 * Public provider profiles (/provider/:id) are indexable; the similarly
 * named private routes (/provider-dashboard, /provider-portal,
 * /provider-profile/:id, /provider-calendar) are not — hence the trailing
 * slash in the prefix check.
 */
export function isPublicIndexablePath(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (PUBLIC_INDEXABLE_PATHS.includes(path)) return true;
  return /^\/provider\/[^/]+$/.test(path);
}

/** Absolute canonical URL for a public path, on the www host. */
export function canonicalUrl(path: string): string {
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
