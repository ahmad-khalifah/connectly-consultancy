import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BarList } from "@/components/data/charts";
import { IndicatorCard } from "@/components/data/IndicatorCard";
import { NationalAgeContext } from "@/components/data/NationalAgeContext";
import { NorthMap } from "@/components/maps/NorthMap";
import { ButtonLink, ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { displayName, getRegion, getState, neighboursOf, STATES, statesInRegion } from "@/data/geography";
import { GROUP_LABELS, INDICATORS, type IndicatorGroup } from "@/data/indicators";
import { formatCompact, stateIndicator, valuesByState } from "@/lib/indicators";

export function generateStaticParams() {
  return STATES.map((s) => ({ state: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/markets/[state]">): Promise<Metadata> {
  const { state } = await params;
  const s = getState(state);
  if (!s) return {};
  return {
    title: `${displayName(s)} market profile`,
    description: `Sourced market indicators for ${s.longName}, Northern Nigeria: population, land area, local government areas and the data still to be collected.`,
    alternates: { canonical: `/markets/${s.slug}` },
  };
}

const GROUP_ORDER: IndicatorGroup[] = ["people", "connectivity", "economy", "services", "geography"];

export default async function StatePage({ params }: PageProps<"/markets/[state]">) {
  const { state } = await params;
  const s = getState(state);
  if (!s) notFound();
  const region = getRegion(s.region)!;
  const neighbours = neighboursOf(s.slug);
  const pops = valuesByState("population-2006");
  const regionBars = statesInRegion(s.region)
    .map((x) => ({ key: x.slug, label: x.isFct ? "FCT" : x.name, value: pops.get(x.slug) ?? 0, href: `/markets/${x.slug}` }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <PageHeader
        title={displayName(s)}
        intro={`${s.isFct ? "The Federal Capital Territory" : `${s.name} State`} is in the ${region.name} region. Its capital is ${s.capital}.`}
        breadcrumb={[
          { label: "Markets", href: "/markets" },
          { label: region.name, href: `/markets#${region.slug}` },
          { label: displayName(s), href: `/markets/${s.slug}` },
        ]}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={`/market-opportunity-explorer?state=${s.slug}`}>Assess an opportunity here</ButtonLink>
          <ButtonLink href={`/markets/dashboard?state=${s.slug}`} variant="secondary">
            View on the dashboard
          </ButtonLink>
        </div>
      </PageHeader>

      <Section labelledBy="indicators">
        <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <h2 id="indicators" className="text-3xl font-semibold">
              Market indicators
            </h2>
            <p className="mt-3 max-w-2xl text-muted">Figures for the whole state, with their source and status. Where we do not hold a reliable state-level figure, it is marked “Data unavailable”. We never substitute a national average.</p>
            {GROUP_ORDER.map((g) => {
              const items = INDICATORS.filter((i) => i.group === g);
              return (
                <div key={g} className="mt-10">
                  <h3 className="text-lg font-semibold">{GROUP_LABELS[g]}</h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((i) => (
                      <IndicatorCard key={i.id} result={stateIndicator(s.slug, i.id)} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="space-y-10 lg:pt-14">
            <div>
              <NorthMap focusState={s.slug} labels={false} linked={false} className="w-full" title={`${displayName(s)} highlighted on a map of Northern Nigeria`} />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Shared borders</h2>
              {neighbours.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {neighbours.map((n) => (
                    <li key={n.slug}>
                      <Link href={`/markets/${n.slug}`} className="inline-block rounded-md border border-line px-3 py-1.5 text-sm hover:border-brand hover:text-brand">
                        {displayName(n)}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted">No borders with other northern states.</p>
              )}
              <p className="mt-3 text-xs text-muted">Northern states only. Computed from GRID3 boundaries.</p>
            </div>
            <div>
              <h2 className="text-lg font-semibold">Population in the {region.name}, 2006 census</h2>
              <div className="mt-4">
                <BarList data={regionBars} format={formatCompact} highlight={s.slug} caption="Source: National Population Commission, 2006 census (secondary copy). A 20-year-old count, useful for comparing states rather than as a current figure." />
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="mist" labelledBy="context">
        <h2 id="context" className="text-3xl font-semibold">
          National context
        </h2>
        <p className="mt-3 max-w-2xl text-muted">Some indicators are only published for Nigeria as a whole. They are shown here for context and are not figures for {displayName(s)}.</p>
        <div className="mt-8 max-w-3xl">
          <NationalAgeContext />
        </div>
      </Section>
      <ContactBand title={`Considering ${displayName(s)}?`} intro="Our market assessments add field research to what is published, so you can decide with local detail rather than state averages." />
    </>
  );
}
