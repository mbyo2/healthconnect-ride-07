import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { isPublicIndexablePath } from "@/lib/seo";

/**
 * Runtime noindex for every non-public route (2026-12-21 indexing fix).
 *
 * The SPA shell (index.html) ships `index, follow` + a homepage canonical,
 * which is correct only for "/". Public pages override it with their own
 * Helmet canonical (www, self-referencing — see lib/seo.ts). Every other
 * route — auth/register/reset, dashboards and all RouteGuard/private
 * pages, payment returns, kiosk/queue displays, and unknown paths that
 * render NotFound — must not be indexed, so this component stamps
 * `noindex, nofollow` on them centrally instead of relying on each page
 * remembering its own Helmet (most private pages never had one).
 *
 * It also strips any canonical / og:url left in the head on those routes:
 * a noindex page canonicalising to the homepage is a conflicting signal.
 * The removal runs after Helmet has applied (setTimeout 0) so it also
 * catches the static shell tags on first load; navigating on to a public
 * page re-adds that page's own canonical via its Helmet.
 */
export const RouteSeo = () => {
  const { pathname } = useLocation();
  const indexable = isPublicIndexablePath(pathname);

  useEffect(() => {
    if (indexable) return;
    const timer = window.setTimeout(() => {
      document
        .querySelectorAll('link[rel="canonical"], meta[property="og:url"]')
        .forEach((el) => el.remove());
    }, 0);
    return () => window.clearTimeout(timer);
  }, [indexable, pathname]);

  if (indexable) return null;
  return (
    <Helmet>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
  );
};

export default RouteSeo;
