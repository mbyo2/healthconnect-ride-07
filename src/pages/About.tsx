import { Helmet } from "react-helmet-async";
import { SITE_URL } from "@/lib/seo";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, HeartPulse, ShieldCheck, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";

const About = () => (
  <div className="min-h-screen bg-canvas text-midnight font-sans transition-colors">
    <Helmet>
      <title>About Doc&apos; O Clock — Zambia&apos;s Healthcare Platform</title>
      <meta name="description" content="Learn how Doc' O Clock connects patients, providers, pharmacies and healthcare institutions across Zambia." />
      <link rel="canonical" href={`${SITE_URL}/about`} />
      <meta property="og:url" content={`${SITE_URL}/about`} />
    </Helmet>

    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link to="/">
        <Button variant="ghost" className="mb-8 flex items-center gap-2"><ArrowLeft size={16} /> Back to Home</Button>
      </Link>

      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <section>
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">About us</p>
          <h1 className="mb-5 text-3xl font-bold tracking-tight sm:text-4xl">Care, connected.</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Doc&apos; O Clock is a healthcare technology platform built to make it simpler for people to find care, book visits, manage prescriptions and connect with trusted healthcare organisations.
          </p>
        </section>
        <img
          src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=85"
          alt="African healthcare professional and patient reviewing care together - Doc' O Clock platform"
          className="h-64 w-full rounded-2xl object-cover"
          loading="lazy"
        />
      </div>

      <section className="mt-16 grid gap-5 md:grid-cols-3">
        {[
          { icon: HeartPulse, title: "For patients", text: "Search for care, book appointments, prepare for visits, manage health information and access telehealth tools." },
          { icon: Stethoscope, title: "For care teams", text: "Support independent professionals with scheduling, patient workflows, telehealth, records and practice operations." },
          { icon: Building2, title: "For organisations", text: "Connect clinics, pharmacies, laboratories, diagnostic centres and hospitals through operational healthcare tools." },
        ].map((item) => (
          <article key={item.title} className="rounded-2xl border border-border/50 bg-card p-6">
            <item.icon className="mb-4 h-7 w-7 text-primary" />
            <h2 className="mb-2 text-lg font-semibold">{item.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="mt-16" aria-labelledby="doc-facts">
        <h2 id="doc-facts" className="mb-5 text-2xl font-bold">Facts about Doc&apos; O Clock</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            { term: "Product", text: "Doc' O Clock — telehealth and hospital management software (Teledoctor + HMS)." },
            { term: "Market", text: "Zambia. Patients book in-person care nationwide and video consultations from anywhere with an internet connection." },
            { term: "Founder", text: "Founded and led by Mabvuto Banda, Founder and CEO." },
            { term: "For patients", text: "Book doctors and other healthcare providers, attend video consultations, and receive digital prescriptions." },
            { term: "Providers", text: "Healthcare professionals across 27 professions, including doctors, specialists, nurses, midwives, dentists and pharmacists." },
            { term: "For institutions", text: "Clinics and hospitals manage appointments, patient records, billing, dispensary, laboratory and ward workflows, with ZRA Smart Invoice fiscal compliance built in for Zambian institutions." },
            { term: "Patient pricing", text: "Patients pay the consultation price set by their chosen provider — each provider sets their own price, shown before booking." },
            { term: "Institution pricing", text: "Healthcare institutions pay a flat subscription for the hospital management platform." },
          ].map((fact) => (
            <div key={fact.term} className="rounded-2xl border border-border/50 bg-card p-5">
              <dt className="mb-1 text-sm font-semibold uppercase tracking-wide text-primary">{fact.term}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground">{fact.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-16 rounded-2xl border border-primary/15 bg-primary/5 p-8 sm:p-10">
        <div className="flex gap-4">
          <ShieldCheck className="mt-1 h-7 w-7 shrink-0 text-primary" />
          <div>
            <h2 className="mb-3 text-2xl font-bold">Safety and responsibility</h2>
            <p className="max-w-3xl leading-relaxed text-muted-foreground">
              Doc&apos; O Clock provides the technology that enables care journeys. Healthcare professionals and institutions remain independently responsible for clinical judgement, treatment, professional conduct and their legal and regulatory duties. The Platform is not an emergency response service and does not replace direct medical care when it is required.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium">
              <Link to="/terms" className="text-primary hover:underline">Read our Terms and Conditions</Link>
              <Link to="/privacy" className="text-primary hover:underline">Read our Privacy Policy</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default About;
