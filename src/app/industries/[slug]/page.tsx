import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ButtonLink, ContactBand, Notice, PageHeader, Section } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { CAPABILITIES } from "@/content/company";
import { getIndustry, INDUSTRIES } from "@/content/industries";
import { getIndicator } from "@/data/indicators";
import { OBSERVATIONS } from "@/data/observations";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const i = getIndustry(slug);
  if (!i) return {};
  return { title: `${i.name} in Northern Nigeria`, description: i.summary, alternates: { canonical: `/industries/${i.slug}` } };
}

export default async function IndustryPage({ params }: PageProps<"/industries/[slug]">) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();
  const experience = CASE_STUDIES.filter((c) => c.published && industry.experience?.includes(c.slug));

  return (
    <>
      <PageHeader
        title={industry.name}
        intro={industry.summary}
        breadcrumb={[
          { label: "Industries", href: "/industries" },
          { label: industry.name, href: `/industries/${industry.slug}` },
        ]}
      />
      <Section labelledBy="questions">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="questions" className="text-3xl font-semibold">
              Questions to answer before entry
            </h2>
            <p className="mt-4 text-muted">These are the questions we work through with companies in this sector. The answers differ from state to state, and often from city to city.</p>
          </div>
          <ul className="space-y-4">
            {industry.questions.map((q) => (
              <li key={q} className="border-l-2 border-accent pl-5 text-lg">
                {q}
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Section tone="mist" labelledBy="support">
        <h2 id="support" className="text-3xl font-semibold">
          How Connectly can support you
        </h2>
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          {industry.support.map((s) => {
            const cap = CAPABILITIES.find((c) => c.slug === s.capability)!;
            return (
              <div key={s.capability} className="rounded-lg border border-line bg-paper p-6">
                <h3 className="text-xl font-semibold">
                  <Link href={`/solutions#${cap.slug}`} className="hover:text-brand">
                    {cap.name}
                  </Link>
                </h3>
                <p className="mt-3 text-muted">{s.detail}</p>
              </div>
            );
          })}
        </div>
      </Section>
      <Section labelledBy="data">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="data" className="text-3xl font-semibold">
              Data that matters in this sector
            </h2>
            <p className="mt-4 text-muted">The indicators below shape opportunity in this sector. We show state-level figures only where we hold a sourced dataset.</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {industry.indicators.map((id) => {
                const ind = getIndicator(id);
                const loaded = OBSERVATIONS.some((o) => o.indicatorId === id && o.geography.level === "state");
                return (
                  <li key={id} className="flex items-center justify-between gap-4 py-3">
                    <span>{ind.label}</span>
                    <span className={`shrink-0 rounded px-2 py-0.5 text-xs ${loaded ? "bg-good-soft text-good" : "bg-mist text-muted"}`}>{loaded ? "Available by state" : "Data unavailable"}</span>
                  </li>
                );
              })}
            </ul>
            <ButtonLink href="/markets/dashboard" variant="secondary" className="mt-6">
              Open the dashboard
            </ButtonLink>
          </div>
          <div>
            <h2 className="text-3xl font-semibold">Our experience</h2>
            {experience.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {experience.map((c) => (
                  <li key={c.slug} className="rounded-lg border border-line p-6">
                    <h3 className="text-lg font-semibold">{c.title}</h3>
                    <p className="mt-2 text-muted">{c.summary}</p>
                    <Link href={`/case-studies/${c.slug}`} className="mt-3 inline-block font-semibold text-brand underline-offset-4 hover:underline">
                      Read the case study
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6">
                <Notice>We have not yet published a case study in this sector. We will tell you plainly what relevant experience we have when we discuss your plans.</Notice>
              </div>
            )}
          </div>
        </div>
      </Section>
      <ContactBand title="Planning your entry into Northern Nigeria?" intro={`Tell us about your product and the market you’re considering. We’ll come back with a view on where a ${industry.name} business should start.`} />
    </>
  );
}
