import type { Metadata } from "next";

import { AssessmentClient } from "@/components/tools/AssessmentClient";
import { PageHeader, Section } from "@/components/ui/primitives";
import { INDUSTRIES } from "@/content/industries";
import { REGIONS, STATES } from "@/data/geography";

export const metadata: Metadata = {
  title: "Market Opportunity Assessment",
  description:
    "Describe your product, customers and requirements to get a preliminary commercial assessment for Northern Nigeria: customer segments, phone, smartphone and internet access, sector indicators, regional comparison, barriers, states to investigate and acquisition channels.",
  alternates: { canonical: "/market-opportunities/assessment" },
};

const AREAS = new Set<string>([...REGIONS.map((r) => r.slug), ...STATES.map((s) => s.slug)]);

export default async function AssessmentPage({ searchParams }: PageProps<"/market-opportunities/assessment">) {
  const sp = await searchParams;
  const industry = typeof sp.industry === "string" && INDUSTRIES.some((i) => i.slug === sp.industry) ? sp.industry : undefined;
  const area = typeof sp.area === "string" && AREAS.has(sp.area) ? sp.area : undefined;
  return (
    <>
      <PageHeader
        title="Market Opportunity Assessment"
        intro="Tell us about your product, your customers and what they need to use it. You’ll get a preliminary commercial assessment: who to target, what the evidence says about access and adoption, which states to look at first and how to reach customers. Every figure is sourced and every assumption is stated."
        breadcrumb={[
          { label: "Market Opportunities", href: "/market-opportunities" },
          { label: "Assessment", href: "/market-opportunities/assessment" },
        ]}
      />
      <Section>
        <div className="max-w-4xl">
          <AssessmentClient key={`${industry}-${area}`} initialIndustry={industry} initialArea={area} />
        </div>
      </Section>
    </>
  );
}
