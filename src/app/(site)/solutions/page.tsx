import type { Metadata } from "next";
import Link from "next/link";

import { ButtonLink, ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { CAPABILITIES } from "@/content/company";

export const metadata: Metadata = {
  title: "What we do",
  description: "Market intelligence, market entry and customer adoption for companies expanding into Northern Nigeria: customers who keep using your product, not just sign-ups.",
  alternates: { canonical: "/solutions" },
};

const TONES = ["paper", "mist", "paper"] as const;

export default function SolutionsPage() {
  return (
    <>
      <PageHeader title="What we do" intro="We help new tech startups grow in Northern Nigeria’s underserved communities, in three steps: find your customers with Connectly Intelligence, enter the market through the right partners, then keep those customers using your product. Use one step or all three.">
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
              <p className="mt-3 font-display text-xl text-pine">{c.oneLine}</p>
              <p className="mt-5 text-lg text-muted">{c.description}</p>
              {c.slug === "intelligence" && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href="/market-opportunities/assessment" variant="secondary">
                    Get a market assessment
                  </ButtonLink>
                  <ButtonLink href="/platform" variant="secondary">
                    About Connectly Intelligence
                  </ButtonLink>
                </div>
              )}
              {c.slug === "acquisition" && (
                <ButtonLink href="/about#experience" variant="secondary" className="mt-8">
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
      <ContactBand title="Not sure where to start?" intro="Tell us about your product and the customers you want. We’ll suggest the right mix of research, introductions and on-the-ground support." />
    </>
  );
}
