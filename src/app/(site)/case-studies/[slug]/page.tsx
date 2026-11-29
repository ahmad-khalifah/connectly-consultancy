import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContactBand, Notice, PageHeader, Section } from "@/components/ui/primitives";
import { CASE_STUDIES, getCaseStudy } from "@/content/case-studies";
import { CAPABILITIES } from "@/content/company";
import { getIndustry } from "@/content/industries";

export function generateStaticParams() {
  return CASE_STUDIES.filter((c) => c.published).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) return {};
  return { title: c.title, description: c.summary, alternates: { canonical: `/case-studies/${c.slug}` } };
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const c = getCaseStudy(slug);
  if (!c) notFound();
  const industry = getIndustry(c.industry);
  return (
    <>
      <PageHeader title={c.title} intro={c.summary} breadcrumb={[{ label: "Case studies", href: "/case-studies" }, { label: "Case study", href: `/case-studies/${c.slug}` }]} />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <dl className="space-y-5 self-start rounded-lg bg-mist p-6 text-sm">
            <div>
              <dt className="font-semibold">Client</dt>
              <dd className="text-muted">{c.client}{!c.clientNamed && " (name withheld)"}</dd>
            </div>
            {industry && (
              <div>
                <dt className="font-semibold">Sector</dt>
                <dd><Link href={`/industries/${industry.slug}`} className="text-pine hover:underline">{industry.name}</Link></dd>
              </div>
            )}
            <div>
              <dt className="font-semibold">Market</dt>
              <dd className="text-muted">{c.market}</dd>
            </div>
            <div>
              <dt className="font-semibold">Capabilities</dt>
              <dd className="text-muted">{c.capabilities.map((k) => CAPABILITIES.find((x) => x.slug === k)?.name).join(", ")}</dd>
            </div>
          </dl>
          <div className="max-w-[68ch] text-lg">
            <h2 className="text-2xl font-semibold">The challenge</h2>
            <p className="mt-3 text-ink/90">{c.challenge}</p>
            <h2 className="mt-10 text-2xl font-semibold">What the work involved</h2>
            <ul className="mt-4 space-y-3">
              {c.work.map((w) => (
                <li key={w} className="border-l-2 border-accent pl-4 text-ink/90">{w}</li>
              ))}
            </ul>
            <h2 className="mt-10 text-2xl font-semibold">Results</h2>
            {c.results.length > 0 ? (
              <dl className="mt-4 space-y-3">
                {c.results.map((r) => (
                  <div key={r.label}>
                    <dt className="font-semibold">{r.label}</dt>
                    <dd className="text-muted">{r.detail}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="mt-4">
                <Notice>Performance figures for this engagement are not published. We are happy to discuss the work in more detail in conversation.</Notice>
              </div>
            )}
          </div>
        </div>
      </Section>
      <ContactBand title="Need people on the ground?" intro="Recruitment, onboarding and operational support for companies launching in a new northern market." />
    </>
  );
}
