/**
 * SEO indexing fix (2026-12-21) — regression guards.
 *
 * Root causes fixed: robots.txt named-bot groups cancelling the private
 * disallows for Googlebot; apex (redirecting) runtime canonicals vs the
 * www canonical host; /providers in the sitemap while noindex; private /
 * auth / unknown routes serving the indexable homepage shell; SPA
 * catch-all rewrite making every unknown URL a soft-404 (200).
 *
 * The vercel.json rewrite list is explicit (one entry per App.tsx route)
 * so unknown paths fall through to public/404.html with a real 404.
 * These tests fail if a route is added to App.tsx without a matching
 * rewrite + robots decision, which is the drift risk of that approach.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SITE_URL, PUBLIC_INDEXABLE_PATHS, isPublicIndexablePath, canonicalUrl } from '@/lib/seo';

const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8');

const appRoutes = (): string[] =>
  [...read('src/App.tsx').matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]);

/** Redirect aliases: crawlable on purpose so crawlers see the 308. */
const REDIRECT_ALIASES = [
  '/landing',
  '/login',
  '/register',
  '/providers',
  '/profile-setup',
  '/pharmacy-rx',
  '/telemedicine',
  '/market',
];

/** Instantiate a route pattern to a concrete sample path. */
const sample = (route: string): string =>
  route.replace(/\/:[A-Za-z]+\?/g, '/sample').replace(/\/:[A-Za-z]+/g, '/sample');

const robotsDisallows = (): string[] =>
  read('public/robots.txt')
    .split('\n')
    .filter((l) => l.startsWith('Disallow:'))
    .map((l) => l.replace('Disallow:', '').trim());

const isDisallowed = (path: string): boolean =>
  robotsDisallows().some((rule) =>
    rule.endsWith('$') ? path === rule.slice(0, -1) : path.startsWith(rule),
  );

describe('seo canonical host + indexability allowlist', () => {
  it('canonical host is www (apex redirects to www)', () => {
    expect(SITE_URL).toBe('https://www.doc0clock.online');
    expect(canonicalUrl('/')).toBe('https://www.doc0clock.online/');
    expect(canonicalUrl('/about')).toBe('https://www.doc0clock.online/about');
  });

  it('only public marketing/directory routes are indexable', () => {
    for (const p of PUBLIC_INDEXABLE_PATHS) expect(isPublicIndexablePath(p), p).toBe(true);
    expect(isPublicIndexablePath('/about/')).toBe(true);
    expect(isPublicIndexablePath('/provider/abc-123')).toBe(true);
    for (const p of [
      '/auth',
      '/login',
      '/register',
      '/reset-password',
      '/dashboard',
      '/admin-dashboard',
      '/provider-dashboard',
      '/provider-profile/abc',
      '/appointments/abc',
      '/video-call/room1',
      '/providers',
      '/marketplace-users',
      '/queue-display',
      '/kiosk',
      '/payment-success',
      '/this-route-does-not-exist',
    ]) {
      expect(isPublicIndexablePath(p), p).toBe(false);
    }
  });

  it('no runtime canonical/og:url points at the redirecting apex', () => {
    for (const f of [
      'src/pages/About.tsx',
      'src/pages/Contact.tsx',
      'src/pages/Emergency.tsx',
      'src/pages/Founding.tsx',
      'src/pages/HealthcareInstitutions.tsx',
      'src/pages/HealthcareProfessionals.tsx',
      'src/pages/Landing.tsx',
      'src/pages/Pricing.tsx',
      'src/pages/Privacy.tsx',
      'src/pages/ProviderDetail.tsx',
      'src/pages/SearchPage.tsx',
      'src/pages/Terms.tsx',
      'src/components/subscription/PricingPage.tsx',
    ]) {
      const s = read(f);
      expect(s, f).not.toContain('https://doc0clock.online');
      expect(s, f).toContain('rel="canonical"');
      expect(s, f).toContain('SITE_URL');
    }
    // Privacy/Terms previously had no canonical at all.
    expect(read('src/pages/Privacy.tsx')).toContain('${SITE_URL}/privacy');
    expect(read('src/pages/Terms.tsx')).toContain('${SITE_URL}/terms');
  });

  it('auth/private/NotFound are noindex and do not canonicalise home', () => {
    expect(read('src/App.tsx')).toContain('<RouteSeo />');
    expect(read('src/components/RouteSeo.tsx')).toContain('noindex, nofollow');
    const auth = read('src/pages/Auth.tsx');
    expect(auth).toContain('noindex, nofollow');
    expect(auth).not.toContain('rel="canonical"');
    expect(read('src/pages/NotFound.tsx')).toContain('noindex, nofollow');
    expect(read('src/pages/Chat.tsx')).not.toContain('rel="canonical"');
    expect(read('src/pages/InstitutionSettings.tsx')).not.toContain('rel="canonical"');
  });

  it('index.html shell canonical is www and Helmet-adoptable (data-rh)', () => {
    const html = read('index.html');
    expect(html).toContain('<link rel="canonical" href="https://www.doc0clock.online/" data-rh="true" />');
    expect(html).toContain('name="robots"');
    expect(html).toContain('data-rh="true"');
  });
});

describe('robots.txt', () => {
  it('has a single User-agent group (named groups cancel disallows)', () => {
    const groups = read('public/robots.txt')
      .split('\n')
      .filter((l) => l.startsWith('User-agent:'));
    expect(groups).toEqual(['User-agent: *']);
    expect(read('public/robots.txt')).toContain(
      'Sitemap: https://www.doc0clock.online/sitemap.xml',
    );
  });

  it('disallows every private/auth route, never public or redirect aliases', () => {
    for (const route of appRoutes()) {
      if (route === '*') continue;
      const path = sample(route);
      if (isPublicIndexablePath(path) || REDIRECT_ALIASES.includes(route)) {
        expect(isDisallowed(path), `${route} must stay crawlable`).toBe(false);
      } else {
        expect(isDisallowed(path), `${route} must be disallowed`).toBe(true);
      }
    }
    // Optional-param route: bare and with-id forms both private.
    expect(isDisallowed('/ambient-scribe')).toBe(true);
    expect(isDisallowed('/ambient-scribe/sample')).toBe(true);
    // Legacy payment callback fallback.
    expect(isDisallowed('/payment-return')).toBe(true);
  });
});

describe('sitemap.xml', () => {
  it('lists exactly the indexable public paths on www, no /providers', () => {
    const locs = [...read('public/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => m[1],
    );
    expect(locs).not.toContain('https://www.doc0clock.online/providers');
    expect(new Set(locs)).toEqual(new Set(PUBLIC_INDEXABLE_PATHS.map((p) => canonicalUrl(p))));
  });
});

describe('vercel.json routing', () => {
  const cfg = JSON.parse(read('vercel.json'));

  it('www site url + trailing-slash canonicalisation', () => {
    expect(cfg.build.env.VITE_SITE_URL).toBe('https://www.doc0clock.online');
    expect(cfg.trailingSlash).toBe(false);
  });

  it('permanent redirects for landing/login and other client aliases', () => {
    const bySource = Object.fromEntries(
      cfg.redirects.map((r: { source: string }) => [r.source, r]),
    );
    const expected: Record<string, string> = {
      '/landing': '/',
      '/login': '/auth',
      '/register': '/auth?tab=signup',
      '/providers': '/search',
      '/profile-setup': '/onboarding',
      '/pharmacy-rx': '/prescriptions',
      '/telemedicine': '/video-consultations',
      '/market': '/marketplace',
    };
    for (const [source, destination] of Object.entries(expected)) {
      expect(bySource[source], source).toMatchObject({ destination, permanent: true });
    }
  });

  it('explicit rewrites cover every App route (deep links keep working)', () => {
    const sources = new Set(cfg.rewrites.map((r: { source: string }) => r.source));
    // No catch-all: unknown paths must 404, not soft-404 the shell.
    expect(sources.has('/(.*)')).toBe(false);
    for (const route of appRoutes()) {
      if (route === '*') continue;
      if (route === '/ambient-scribe/:consultationId?') {
        expect(sources.has('/ambient-scribe')).toBe(true);
        expect(sources.has('/ambient-scribe/:consultationId')).toBe(true);
      } else {
        expect(sources.has(route), `missing rewrite for ${route}`).toBe(true);
      }
    }
    // Legacy PayPal return fallback referenced by the edge function.
    expect(sources.has('/payment-return')).toBe(true);
    for (const r of cfg.rewrites) expect(r.destination).toBe('/index.html');
  });

  it('public/404.html exists and is noindex (real 404 for unknown paths)', () => {
    const html = read('public/404.html');
    expect(html).toContain('noindex, nofollow');
    expect(html).toContain('Page Not Found');
  });
});
