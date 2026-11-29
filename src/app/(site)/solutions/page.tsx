import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink, ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { CAPABILITIES } from "@/content/company";

export const metadata: Metadata = {
  title: "Solutions",
  description: "Connectly Intelligence, Connectly Network and Connectly Activation: research, local relationships and execution for market entry in Northern Nigeria.",
  alternates: { canonical: "/solutions" },
};

const TONES = ["paper", "mist", "paper"] as const;

export default function SolutionsPage() {
  return (
    <>
      <PageHeader title="Solutions for entering a new market" intro="Use one capability or all three. Most companies start with intelligence, then bring in network and activation once they have chosen where to begin.">
        <nav aria-label="Capabilities" className="mt-8 flex flex-wrap gap-3">
          {CAPABILITIES.map((c) => (
            <Link key={c.slug} href={`#${c.slug}`} className="rounded-md border border-line px-4 py-2 text-sm font-medium hover:border-brand hover:text-brand">
              {c.name}
            </Link>
          ))}
        </nav>
      </PageHeader>
      {CAPABILITIES.map((c, i) => (
        <Section key={c.slug} id={c.slug} tone={TONES[i]} labelledBy={`${c.slug}-h`} className="scroll-mt-16">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 id={`${c.slug}-h`} className="text-3xl font-semibold sm:text-4xl">
                {c.name}
              </h2>
              <p className="mt-3 font-display text-xl text-brand">{c.oneLine}</p>
              <p className="mt-5 text-lg text-muted">{c.description}</p>
              {c.slug === "intelligence" && (
                <ButtonLink href="/market-opportunity-explorer" variant="secondary" className="mt-8">
                  Try the Opportunity Explorer
                </ButtonLink>
              )}
              {c.slug === "activation" && (
                <ButtonLink href="/case-studies/tricycle-financing-driver-recruitment" variant="secondary" className="mt-8">
                  See an example
                </ButtonLink>
              )}
            </div>
            <dl className="divide-y divide-line border-y border-line">
              {c.services.map((s) => (
                <div key={s.name} className="py-5">
                  <dt className="text-lg font-semibold">{s.name}</dt>
                  <dd className="mt-1 text-muted">{s.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Section>
      ))}
      <ContactBand title="Not sure where to start?" intro="Tell us about your product and the market you’re considering. We’ll suggest the right mix of research, introductions and on-the-ground support." />
    </>
  );
}
