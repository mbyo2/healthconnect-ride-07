// @ts-nocheck -- follows the Landing pages' loose-typings convention
import { Helmet } from "react-helmet-async";
import { SITE_URL } from "@/lib/seo";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  PenLine,
  Presentation,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { fetchFoundingWall } from "@/services/foundingFacilities";
import {
  FOUNDING_CAP,
  foundingCounterText,
  foundingPlacesLeft,
  type FoundingWallData,
} from "@/lib/founding";

const CLAIM_HREF = "/institution-registration?source=founding10";

const FOUNDING_PERKS = [
  {
    title: "The founding terms, in writing",
    desc: "A 30-day free pilot; then K350 per doctor per month plus K2,500 per facility per month; then the standard tier rate (Basic K8,500 · Standard K22,000 · Enterprise K90,500 per month). Signings in 2026 also qualify for up to 50% off year one on multi-year terms.",
  },
  {
    title: "A permanent place on the Founding Wall",
    desc: "Your facility's name on this page, permanently — listed only after signing, and only with your written consent.",
  },
  {
    title: "A Founding Facility badge in the app",
    desc: "Shown on your facility's dashboard, so your team and patients see founding status.",
  },
  {
    title: "A launch moment at your facility",
    desc: "A proper launch at your facility, publicised by Doc'O Clock.",
  },
];

const PLATFORM_FEATURES = [
  "Patient booking and video consultations",
  "Outpatient and inpatient workflows, wards and theatre",
  "Laboratory and imaging",
  "Dispensary",
  "Billing with NHIMA claims prepared, tracked and reconciled in the same system",
  "Accounts for company patients treated on employer credit",
  "ZRA Smart Invoice, live for Zambian facilities",
];

const CLAIM_STEPS = [
  {
    icon: Presentation,
    title: "1. Book a walkthrough",
    desc: "We show you the system running, on your own facility's workflows.",
  },
  {
    icon: PenLine,
    title: "2. Sign the commercial agreement",
    desc: "The founding terms above are the terms in it. The counter moves only when a facility signs.",
  },
  {
    icon: Award,
    title: "3. Your name goes on the wall",
    desc: "Only with your written consent, and only after signing. Interest is never displayed as a signing.",
  },
];

const Founding = () => {
  const [scrolled, setScrolled] = useState(false);
  const [wall, setWall] = useState<FoundingWallData | null>(null);
  const [wallLoaded, setWallLoaded] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let live = true;
    fetchFoundingWall().then((data) => {
      if (!live) return;
      setWall(data);
      setWallLoaded(true);
    });
    return () => {
      live = false;
    };
  }, []);

  const claimed = wall?.claimed ?? 0;
  const cap = wall?.cap ?? FOUNDING_CAP;
  const namedCount = wall?.wall.length ?? 0;
  const withheldCount = Math.max(0, claimed - namedCount);
  const openCount = foundingPlacesLeft(claimed, cap);

  return (
    <>
      <Helmet>
        <html lang="en-ZM" />
        <title>The Founding 10 | Doc&apos; O Clock Zambia</title>
        <meta
          name="description"
          content="Doc'O Clock is opening 10 founding places for Zambian health facilities: founding terms in writing, a permanent place on the public Founding Wall, and a launch at your facility."
        />
        <link rel="canonical" href={`${SITE_URL}/founding`} />
        <meta property="og:title" content="The Founding 10 | Doc' O Clock" />
        <meta
          property="og:description"
          content="10 founding places for Zambian clinics and hospitals. The counter moves only when a facility signs."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/founding`} />
      </Helmet>

      <div className="min-h-screen bg-canvas text-midnight font-sans antialiased">
        <LandingHeader scrolled={scrolled} />
        <main id="main-content">
          {/* Hero */}
          <section className="relative overflow-hidden bg-canvas">
            <div className="relative z-10 mx-auto max-w-content px-4 pt-28 text-center sm:px-6 sm:pt-32 lg:px-8">
              <p className="inline-flex items-center gap-2 rounded-pill border border-canvas-silk bg-white dark:bg-slate-900 px-4 py-1.5 text-xs font-semibold text-graphite-600 dark:text-slate-300">
                <Building2 className="h-3.5 w-3.5 text-primary-500" />
                For clinics &amp; hospitals in Zambia
              </p>
              <h1 className="mx-auto mt-6 max-w-4xl font-display text-[2.5rem] font-medium leading-[1.05] tracking-tight text-midnight sm:text-6xl">
                The Founding 10
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed tracking-wide text-graphite-500 dark:text-slate-400">
                Doc&apos;O Clock is opening 10 founding places for Zambian health
                facilities. When they are gone, they are gone — the Founding Wall
                will never hold more than 10 names.
              </p>

              <div className="mx-auto mt-8 max-w-xl rounded-card border border-canvas-silk bg-white dark:bg-slate-900 p-6 shadow-card">
                {wallLoaded && wall ? (
                  <>
                    <p className="font-display text-4xl font-medium text-midnight sm:text-5xl">
                      {claimed} <span className="text-graphite-400">of</span> {cap}
                    </p>
                    <p className="mt-2 text-sm font-medium text-graphite-600 dark:text-slate-300">
                      {foundingCounterText(claimed, cap)}
                      {openCount > 0 ? ` — ${openCount} still open.` : " — the founding cohort is full."}
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-medium text-graphite-500 dark:text-slate-400">
                    {wallLoaded
                      ? "The live counter is unavailable right now — please check back shortly."
                      : "Loading the live counter…"}
                  </p>
                )}
                <Link
                  to={CLAIM_HREF}
                  className="mt-5 inline-flex items-center gap-2 rounded-pill bg-gold px-6 py-3 text-sm font-semibold text-gold-ink transition-colors hover:bg-gold-deep"
                >
                  Claim a founding place <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-3 text-xs text-graphite-400">
                  Claiming starts your facility application — a place is only
                  counted when the commercial agreement is signed.
                </p>
              </div>
            </div>
          </section>

          {/* What a Founding Facility gets */}
          <section className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <h2 className="font-display text-3xl font-medium tracking-tight text-midnight sm:text-4xl">
                What a Founding Facility gets
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {FOUNDING_PERKS.map((perk) => (
                  <div
                    key={perk.title}
                    className="rounded-card border border-canvas-silk bg-white dark:bg-slate-900 p-6"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-500" />
                      <div>
                        <h3 className="text-base font-semibold text-midnight">{perk.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-graphite-500 dark:text-slate-400">
                          {perk.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* What Doc'O Clock runs */}
          <section className="border-y border-canvas-silk bg-white px-4 py-14 dark:bg-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <h2 className="font-display text-3xl font-medium tracking-tight text-midnight sm:text-4xl">
                What Doc&apos;O Clock runs for a facility
              </h2>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PLATFORM_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 rounded-card border border-canvas-silk bg-canvas dark:bg-slate-800 p-4 text-sm font-medium text-graphite-600 dark:text-slate-200"
                  >
                    <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* How claiming works */}
          <section className="px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <h2 className="font-display text-3xl font-medium tracking-tight text-midnight sm:text-4xl">
                How claiming works
              </h2>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {CLAIM_STEPS.map((step) => (
                  <div
                    key={step.title}
                    className="rounded-card border border-canvas-silk bg-white dark:bg-slate-900 p-6"
                  >
                    <step.icon className="h-6 w-6 text-primary-500" />
                    <h3 className="mt-3 text-base font-semibold text-midnight">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-graphite-500 dark:text-slate-400">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* The Founding Wall */}
          <section className="border-t border-canvas-silk bg-canvas-bone px-4 py-14 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content">
              <h2 className="font-display text-3xl font-medium tracking-tight text-midnight sm:text-4xl">
                The Founding Wall
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite-500 dark:text-slate-400">
                Signed Founding Facilities only — a name appears here only after
                signing, and only with the facility&apos;s written consent. Some
                founding facilities may choose not to be named; the counter above
                counts every signing.
              </p>

              {wallLoaded && wall && claimed === 0 ? (
                <p className="mt-10 text-center font-display text-2xl font-medium text-midnight sm:text-3xl">
                  The first name here could be yours
                </p>
              ) : null}

              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {Array.from({ length: cap }, (_, i) => i + 1).map((slot) => {
                  const entry = wall?.wall.find((w) => w.sequence === slot);
                  return (
                    <div
                      key={slot}
                      className="flex min-h-[7.5rem] flex-col justify-between rounded-card border border-canvas-silk bg-white dark:bg-slate-900 p-4"
                    >
                      <span className="text-xs font-semibold text-graphite-400">
                        #{slot}
                      </span>
                      {entry ? (
                        <div>
                          <p className="text-sm font-semibold leading-snug text-midnight">
                            {entry.display_name}
                          </p>
                          <p className="mt-1 text-xs text-graphite-400">
                            Signed {entry.signed_month}
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-graphite-400">Open place</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {wallLoaded && wall && withheldCount > 0 ? (
                <p className="mt-4 text-xs text-graphite-400">
                  {withheldCount} founding {withheldCount === 1 ? "facility has" : "facilities have"}{" "}
                  signed without being named here, at their own choice.
                </p>
              ) : null}

              <div className="mt-10 text-center">
                <Link
                  to={CLAIM_HREF}
                  className="inline-flex items-center gap-2 rounded-pill bg-gold px-6 py-3 text-sm font-semibold text-gold-ink transition-colors hover:bg-gold-deep"
                >
                  Claim a founding place <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Terms strip */}
          <section className="px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-content rounded-card border border-canvas-silk bg-white dark:bg-slate-900 p-6 text-center">
              <p className="text-sm leading-relaxed text-graphite-600 dark:text-slate-300">
                <strong className="text-midnight">Founding terms:</strong> 30 days free
                pilot → K350 per doctor/month + K2,500 per facility/month → tier rate
                (Basic K8,500 · Standard K22,000 · Enterprise K90,500 per month). 2026
                signings: up to 50% off year one on multi-year terms.
              </p>
            </div>
          </section>
        </main>
        <LandingFooter />
      </div>
    </>
  );
};

export default Founding;
