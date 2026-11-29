import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SectorIntelligenceView } from "@/components/evidence/SectorIntelligenceView";
import { ButtonLink, ContactBand, Notice, PageHeader, Section } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { CAPABILITIES } from "@/content/company";
import { getIndustry, INDUSTRIES } from "@/content/industries";
import { ASSESSMENT_PATH } from "@/lib/site";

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
      <PageHeader title={industry.name} intro={industry.summary} breadcrumb={[{ label: "Industries", href: "/industries" }, { label: industry.name, href: `/industries/${industry.slug}` }]}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`${ASSESSMENT_PATH}?industry=${industry.slug}`}>Assess your opportunity</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Talk to our team
          </ButtonLink>
        </div>
      </PageHeader>

      <Section labelledBy="intel">
        <div className="max-w-2xl">
          <h2 id="intel" className="text-3xl font-semibold">
            What the data says
          </h2>
          <p className="mt-3 text-muted">The customer and market indicators that matter most in this sector, from published sources. Only figures that meet our data standard are shown.</p>
        </div>
        <div className="mt-10">
          <SectorIntelligenceView sector={industry.slug} />
        </div>
      </Section>

      <Section tone="mist" labelledBy="questions">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="questions" className="text-3xl font-semibold">
              Questions to answer before entry
            </h2>
            <p className="mt-4 text-muted">The answers differ from state to state, and often from city to city. Our market intelligence work answers them with field research.</p>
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

      <Section labelledBy="support">
        <h2 id="support" className="text-3xl font-semibold">
          How Connectly can help
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {industry.support.map((s) => {
            const cap = CAPABILITIES.find((c) => c.slug === s.capability)!;
            return (
              <div key={s.capability} className="rounded-xl border border-line p-6">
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
        <div className="mt-10 max-w-2xl">
          {experience.length > 0 ? (
            <p>
              Related experience:{" "}
              <Link href="/about#experience" className="font-semibold text-brand underline-offset-4 hover:underline">
                {experience[0].title}
              </Link>
            </p>
          ) : (
            <Notice>We have not published a case study in this sector yet. We will tell you plainly what relevant experience we have when we discuss your plans.</Notice>
          )}
        </div>
      </Section>
      <ContactBand title="Planning your launch in Northern Nigeria?" />
    </>
  );
}
