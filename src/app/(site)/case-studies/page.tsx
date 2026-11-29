import type { Metadata } from "next";
import Link from "next/link";

import { ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { getIndustry } from "@/content/industries";

export const metadata: Metadata = {
  title: "Case studies",
  description: "Practical experience in local market access, recruitment and operational support in Northern Nigeria.",
  alternates: { canonical: "/case-studies" },
};

export default function CaseStudiesPage() {
  const items = CASE_STUDIES.filter((c) => c.published);
  return (
    <>
      <PageHeader title="Case studies" intro="Work we have done on the ground. We publish client names and results only with the client’s agreement." />
      <Section labelledBy="list">
        <h2 id="list" className="sr-only">Case studies</h2>
        <ul className="grid gap-6 lg:grid-cols-2">
          {items.map((c) => (
            <li key={c.slug}>
              <Link href={`/case-studies/${c.slug}`} className="group block h-full rounded-lg border border-line p-7 hover:border-brand">
                <span className="text-sm font-medium text-accent-ink">{getIndustry(c.industry)?.name}</span>
                <span className="mt-2 block font-display text-2xl font-semibold group-hover:text-brand">{c.title}</span>
                <span className="mt-3 block text-muted">{c.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand />
    </>
  );
}
