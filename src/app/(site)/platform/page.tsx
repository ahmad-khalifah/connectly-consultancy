import type { Metadata } from "next";

import { Flywheel, IntelligenceCard } from "@/components/home/HomeWidgets";
import { EarlyAccessSection, LayersSection, StatusTag } from "@/components/platform/sections";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/ui/primitives";
import { AVAILABLE_NOW, IN_DEVELOPMENT, PLATFORM } from "@/content/platform";
import { intelligencePlaces } from "@/lib/home-data";
import { EARLY_ACCESS_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Connectly Intelligence",
  description:
    "Market intelligence for Northern Nigeria: published data, field data and a clear view of the gaps, with a field team to act on it. The market assessment and regional data are available now; request early access to the rest.",
  alternates: { canonical: "/platform" },
};

const FIELD_RULES = [
  { title: "Consent first", detail: "People are told who is asking and why, and agree before answering. We follow the Nigeria Data Protection Act." },
  { title: "Every entry traceable", detail: "Each record keeps its location, date and who collected it, so it can be checked later." },
  { title: "Checked before it counts", detail: "Duplicate, incomplete or suspicious entries are flagged and reviewed by a person before they are used." },
  { title: "Shared only in aggregate", detail: "Clients see patterns by place and group, not personal details." },
];

export default function PlatformPage() {
  const places = intelligencePlaces();
  return (
    <>
      <section className="bg-canvas">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-tight sm:text-[3.4rem]">{PLATFORM.name}</h1>
            <p className="mt-5 max-w-lg text-lg text-muted sm:text-xl">
              Market intelligence for Northern Nigeria, built from published data and data collected on the ground, with a team to act on it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={EARLY_ACCESS_PATH} variant="accent">
                Request early access
              </ButtonLink>
              <ButtonLink href="/market-opportunities" variant="secondary">
                Explore the data
              </ButtonLink>
            </div>
            <p className="mt-8 max-w-md text-sm text-muted">{PLATFORM.status}</p>
          </div>
          <IntelligenceCard places={places} />
        </Container>
      </section>

      <LayersSection id="layers" />

      <Section tone="mist" labelledBy="roadmap">
        <SectionHeading id="roadmap" title="What’s available, and what’s coming" intro="We show only what works today as available. Everything else is labelled as in development." />
        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-3 text-xl font-semibold">
              Open now <StatusTag status="live" />
            </h3>
            <ul className="mt-5 space-y-4">
              {AVAILABLE_NOW.map((a) => (
                <li key={a.title} className="rounded-xl bg-paper p-6">
                  <p className="text-lg font-semibold">{a.title}</p>
                  <p className="mt-1 text-muted">{a.detail}</p>
                  <ButtonLink href={a.href} variant="secondary" className="mt-5">
                    {a.cta}
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="flex items-center gap-3 text-xl font-semibold">
              Early access <StatusTag status="development" />
            </h3>
            <ul className="mt-5 space-y-4">
              {IN_DEVELOPMENT.map((a) => (
                <li key={a.title} className="rounded-xl border border-dashed border-ink/20 p-6">
                  <p className="text-lg font-semibold">{a.title}</p>
                  <p className="mt-1 text-muted">{a.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="field-rules">
        <SectionHeading
          id="field-rules"
          title="How we collect field data"
          intro="Field data is only valuable if it can be trusted. These rules apply to every survey and sign-up our teams record."
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FIELD_RULES.map((r) => (
            <li key={r.title} className="rounded-xl border border-line p-6">
              <p className="text-lg font-semibold">{r.title}</p>
              <p className="mt-2 text-sm text-muted">{r.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="mist" labelledBy="flywheel">
        <SectionHeading
          id="flywheel"
          title="Why it gets better with every campaign"
          intro="A consultancy starts from zero with each client. Connectly keeps the verified ground data from every campaign, so the platform and the field network become more valuable over time."
        />
        <div className="mt-12">
          <Flywheel />
        </div>
      </Section>

      <EarlyAccessSection title="Help shape Connectly Intelligence" />
    </>
  );
}
