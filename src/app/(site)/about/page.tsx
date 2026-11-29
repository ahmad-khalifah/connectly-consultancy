import type { Metadata } from "next";

import { NorthMap } from "@/components/maps/NorthMap";
import { ContactBand, PageHeader, Section, SectionHeading } from "@/components/ui/primitives";
import { CAPABILITIES, COMPANY } from "@/content/company";

export const metadata: Metadata = {
  title: "About",
  description: "Connectly helps startups, technology companies and businesses discover, enter and grow across Northern Nigeria.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  { title: "Evidence before opinion", detail: "We show where every figure comes from and how much weight it can carry. When the data does not exist, we say so and plan the field research to fill the gap." },
  { title: "Local by default", detail: "Markets are made by people: traders, associations, community leaders and institutions. Our work starts with them, not with a spreadsheet." },
  { title: "From plan to customers", detail: "Research is only useful if it leads somewhere. We stay with a company from the first assessment through to its first customers in a new state." },
  { title: "Honest about uncertainty", detail: "We separate sourced facts, estimates, assumptions and recommendations, so you always know which is which." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="We help companies enter and grow across Northern Nigeria" intro={`${COMPANY.legalName} is building ${COMPANY.positioning.charAt(0).toLowerCase()}${COMPANY.positioning.slice(1, -1)}.`} />
      <Section labelledBy="what">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="max-w-2xl">
            <h2 id="what" className="text-3xl font-semibold sm:text-4xl">
              What Connectly does
            </h2>
            <div className="prose-c mt-6 text-lg text-muted">
              <p>
                Connectly helps businesses understand new markets, identify potential customers, develop market entry strategies, establish local partnerships, acquire customers and carry out regional expansion.
              </p>
              <p>
                We combine market intelligence, regional knowledge, technology, local networks and operational execution. Our aim is to be a trusted market access partner for companies that want to enter and scale across Northern Nigeria.
              </p>
            </div>
          </div>
          <NorthMap className="mx-auto w-full max-w-lg" labels={false} linked={false} title="Northern Nigeria, the region Connectly works in" />
        </div>
      </Section>
      <Section tone="mist" labelledBy="how-we-work">
        <SectionHeading id="how-we-work" title="How we work" />
        <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="border-l-2 border-accent pl-5">
              <h3 className="text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-muted">{p.detail}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section labelledBy="capabilities">
        <SectionHeading id="capabilities" title="Our capabilities" />
        <dl className="mt-10 divide-y divide-line border-y border-line">
          {CAPABILITIES.map((c) => (
            <div key={c.slug} className="grid gap-2 py-6 sm:grid-cols-[1fr_2fr]">
              <dt className="font-display text-xl font-semibold">{c.name}</dt>
              <dd className="text-muted">{c.description}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <ContactBand />
    </>
  );
}
