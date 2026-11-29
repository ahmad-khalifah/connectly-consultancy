import type { Metadata } from "next";
import Link from "next/link";

import { ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { INSIGHTS } from "@/content/insights";

export const metadata: Metadata = {
  title: "Insights",
  description: "Notes from Connectly on market data, market entry and expansion across Northern Nigeria.",
  alternates: { canonical: "/insights" },
};

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function InsightsPage() {
  return (
    <>
      <PageHeader title="Insights" intro="How we think about data, market entry and growth in Northern Nigeria." />
      <Section labelledBy="articles">
        <h2 id="articles" className="sr-only">Articles</h2>
        <ul className="divide-y divide-line border-y border-line">
          {INSIGHTS.map((a) => (
            <li key={a.slug}>
              <Link href={`/insights/${a.slug}`} className="group grid gap-2 py-8 sm:grid-cols-[10rem_1fr] sm:gap-8">
                <time dateTime={a.published} className="text-sm text-muted">{fmt.format(new Date(a.published))}</time>
                <span>
                  <span className="block font-display text-2xl font-semibold group-hover:text-brand">{a.title}</span>
                  <span className="mt-2 block max-w-2xl text-muted">{a.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <ContactBand />
    </>
  );
}
