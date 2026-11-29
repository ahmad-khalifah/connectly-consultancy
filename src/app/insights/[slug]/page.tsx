import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { getInsight, INSIGHTS } from "@/content/insights";
import { absoluteUrl } from "@/lib/site";

export function generateStaticParams() {
  return INSIGHTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getInsight(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    alternates: { canonical: `/insights/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.summary, publishedTime: a.published },
  };
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function InsightPage({ params }: PageProps<"/insights/[slug]">) {
  const { slug } = await params;
  const a = getInsight(slug);
  if (!a) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.summary,
    datePublished: a.published,
    author: { "@type": "Organization", name: "Connectly" },
    publisher: { "@type": "Organization", name: "Connectly Technologies Ltd" },
    mainEntityOfPage: absoluteUrl(`/insights/${a.slug}`),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHeader title={a.title} intro={a.summary} breadcrumb={[{ label: "Insights", href: "/insights" }, { label: "Article", href: `/insights/${a.slug}` }]}>
        <p className="mt-6 text-sm text-muted">
          By Connectly, <time dateTime={a.published}>{fmt.format(new Date(a.published))}</time>
        </p>
      </PageHeader>
      <Section>
        <article className="max-w-[68ch] text-lg leading-relaxed">
          {a.sections.map((s, i) => (
            <section key={i} className="mt-10 first:mt-0">
              {s.heading && <h2 className="mb-4 text-2xl font-semibold">{s.heading}</h2>}
              <div className="prose-c text-ink/90">
                {s.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </article>
      </Section>
      <ContactBand />
    </>
  );
}
