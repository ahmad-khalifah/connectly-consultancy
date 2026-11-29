import type { Metadata } from "next";

import { PageHeader, Section } from "@/components/ui/primitives";
import { COMPANY } from "@/content/company";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Connectly handles information submitted through this website.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy notice" intro="How we handle the information you send us through this website." />
      <Section>
        <div className="prose-c max-w-[68ch] text-ink/90">
          <h2 className="mb-3 text-2xl font-semibold">Who we are</h2>
          <p>{COMPANY.legalName}, {COMPANY.address.join(", ")}, is responsible for the information collected on this website.</p>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">What we collect</h2>
          <p>When you send an enquiry we collect the details you enter: your name, email address, company, phone number if given, and your message. If you choose to send us the results of the Market Opportunity Explorer or the Expansion Readiness Assessment, we also receive the answers you gave and the summary the tool produced.</p>
          <p>The tools themselves run without storing your answers unless you choose to send them to us. To protect the site from abuse we record a one-way hash of your network address for a short time to limit repeated submissions.</p>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">How we use it</h2>
          <p>We use your details only to reply to your enquiry and to discuss the services you asked about. We do not sell your information or add you to marketing lists without your agreement.</p>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">Who processes it</h2>
          <p>Enquiries are stored in our database and delivered to our team by email through our email provider. These providers process the information on our behalf.</p>
          <h2 className="mb-3 mt-10 text-2xl font-semibold">Your rights</h2>
          <p>Under the Nigeria Data Protection Act 2023 you can ask to see, correct or delete the information we hold about you.{COMPANY.email ? ` Write to ${COMPANY.email}.` : " Contact us through the enquiry form."}</p>
        </div>
      </Section>
    </>
  );
}
