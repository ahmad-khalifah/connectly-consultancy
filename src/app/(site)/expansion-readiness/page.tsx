import type { Metadata } from "next";

import { ReadinessClient } from "@/components/tools/ReadinessClient";
import { PageHeader, Section } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Expansion Readiness Assessment",
  description: "Answer a few questions about your product, customers, budget and partners to see how ready you are to expand into Northern Nigeria, and what to do next.",
  alternates: { canonical: "/expansion-readiness" },
};

export default function ReadinessPage() {
  return (
    <>
      <PageHeader
        title="Expansion Readiness Assessment"
        intro="How ready is your company to enter Northern Nigeria? Answer questions on six areas that decide whether an entry succeeds. You’ll see where you’re strong, what to fix first and a recommended approach."
      />
      <Section>
        <div className="max-w-4xl">
          <ReadinessClient />
        </div>
      </Section>
    </>
  );
}
