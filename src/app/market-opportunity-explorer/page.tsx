import type { Metadata } from "next";

import { ExplorerClient } from "@/components/tools/ExplorerClient";
import { PageHeader, Section } from "@/components/ui/primitives";
import { REGIONS, STATES } from "@/data/geography";

export const metadata: Metadata = {
  title: "Market Opportunity Explorer",
  description: "Describe your product and get a preliminary market opportunity assessment for Northern Nigeria, built on sourced data with every assumption labelled.",
  alternates: { canonical: "/market-opportunity-explorer" },
};

const VALID = new Set<string>([...REGIONS.map((r) => r.slug), ...STATES.map((s) => s.slug)]);

export default async function ExplorerPage({ searchParams }: PageProps<"/market-opportunity-explorer">) {
  const sp = await searchParams;
  const state = typeof sp.state === "string" && VALID.has(sp.state) ? sp.state : undefined;
  return (
    <>
      <PageHeader
        title="Market Opportunity Explorer"
        intro="Tell us about your product and where you want to grow. You’ll get a preliminary report covering customers, regions, data, barriers and an entry approach, with every sourced fact, assumption and recommendation clearly labelled."
      />
      <Section>
        <div className="max-w-4xl">
          <ExplorerClient key={state ?? "all"} initialArea={state} />
        </div>
      </Section>
    </>
  );
}
