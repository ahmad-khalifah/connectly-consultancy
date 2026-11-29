import type { Metadata } from "next";
import Link from "next/link";

import { ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { INDUSTRIES } from "@/content/industries";

export const metadata: Metadata = {
  title: "Industries",
  description: "How Connectly supports fintech, healthtech, edtech, agritech, mobility, e-commerce, telecommunications, clean energy and SME-focused companies entering Northern Nigeria.",
  alternates: { canonical: "/industries" },
};

export default function IndustriesPage() {
  return (
    <>
      <PageHeader title="Industries" intro="Each sector needs different evidence. A fintech company needs account ownership and phone-based payments; a healthtech company needs health service use. Each page shows the sourced indicators for that sector, the questions to answer and how we help." />
      <Section labelledBy="list">
        <h2 id="list" className="sr-only">
          Sectors
        </h2>
        <ul className="divide-y divide-line border-y border-line">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="group grid gap-2 py-7 sm:grid-cols-[1fr_2fr] sm:gap-8">
                <span className="font-display text-2xl font-semibold group-hover:text-brand">{i.name}</span>
                <span className="text-muted">{i.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand />
    </>
  );
}
