import type { Metadata } from "next";
import Link from "next/link";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageHeader, Section } from "@/components/ui/primitives";
import { COMPANY, ENQUIRY_TYPES } from "@/content/company";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Request a market assessment, customer acquisition support, regional partnerships, market research or operational support in Northern Nigeria.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" && ENQUIRY_TYPES.some((t) => t.value === sp.type) ? sp.type : undefined;
  return (
    <>
      <PageHeader title="Discuss your expansion" intro="Tell us what you’re building and where you want to grow. We reply to every enquiry by email." />
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr]">
          <EnquiryForm initialType={type} />
          <aside className="space-y-8">
            <div>
              <h2 className="text-xl font-semibold">Not ready to talk yet?</h2>
              <p className="mt-2 text-muted">Start with one of our tools. You can send us the result when you’re ready.</p>
              <ul className="mt-4 space-y-2">
                <li>
                  <Link href="/market-opportunity-explorer" className="font-semibold text-pine hover:underline">
                    Market Opportunity Explorer
                  </Link>
                </li>
                <li>
                  <Link href="/expansion-readiness" className="font-semibold text-pine hover:underline">
                    Expansion Readiness Assessment
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-xl font-semibold">Office</h2>
              <address className="mt-2 not-italic text-muted">
                {COMPANY.legalName}
                <br />
                {COMPANY.address.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </address>
              {COMPANY.email && (
                <p className="mt-3">
                  <a href={`mailto:${COMPANY.email}`} className="text-pine hover:underline">
                    {COMPANY.email}
                  </a>
                </p>
              )}
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
