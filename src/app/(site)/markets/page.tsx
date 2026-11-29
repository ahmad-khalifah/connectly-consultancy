import type { Metadata } from "next";
import Link from "next/link";

import { NorthMap, RegionLegend } from "@/components/maps/NorthMap";
import { ButtonLink, ContactBand, PageHeader, Section } from "@/components/ui/primitives";
import { REGIONS, statesInRegion } from "@/data/geography";
import { INDICATORS } from "@/data/indicators";
import { OBSERVATIONS } from "@/data/observations";
import { formatValue, stateIndicator } from "@/lib/indicators";

export const metadata: Metadata = {
  title: "Markets: Northern Nigeria coverage",
  description: "Explore the North West, North East and North Central regions of Nigeria state by state, with sourced indicators and clearly marked data gaps.",
  alternates: { canonical: "/markets" },
};

const stateIndicatorCount = INDICATORS.length;

function coverageFor(slug: string) {
  return INDICATORS.filter((i) => OBSERVATIONS.some((o) => o.indicatorId === i.id && o.geography.level === "state" && o.geography.slug === slug)).length;
}

export default function MarketsPage() {
  return (
    <>
      <PageHeader title="Northern Nigeria market coverage" intro="Three geopolitical regions, 19 states and the Federal Capital Territory. Choose a region or state to see what we know, where it comes from and what is still missing.">
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/markets/dashboard">Open the intelligence dashboard</ButtonLink>
          <ButtonLink href="/methodology" variant="secondary">
            How we source data
          </ButtonLink>
        </div>
      </PageHeader>
      <Section tone="mist" labelledBy="map-h">
        <h2 id="map-h" className="sr-only">
          Map
        </h2>
        <div className="mx-auto max-w-4xl">
          <NorthMap className="h-auto w-full" />
          <div className="mt-4">
            <RegionLegend />
          </div>
        </div>
      </Section>
      {REGIONS.map((r, idx) => (
        <Section key={r.slug} id={r.slug} tone={idx % 2 ? "mist" : "paper"} labelledBy={`${r.slug}-h`} className="scroll-mt-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <h2 id={`${r.slug}-h`} className="text-3xl font-semibold sm:text-4xl">
                {r.name}
              </h2>
              <p className="mt-4 text-muted">{r.summary}</p>
              <NorthMap focusRegion={r.slug} labels={false} linked={false} className="mt-8 w-full max-w-sm" title={`${r.name} highlighted on a map of Northern Nigeria`} />
            </div>
            <div className="overflow-x-auto">
              <table className="tabular w-full min-w-[520px] text-left text-sm">
                <caption className="sr-only">States in the {r.name} region</caption>
                <thead>
                  <tr className="border-b-2 border-ink text-muted">
                    <th scope="col" className="py-3 pr-3 font-medium">State</th>
                    <th scope="col" className="py-3 pr-3 font-medium">Capital</th>
                    <th scope="col" className="py-3 pr-3 text-right font-medium">Population, 2006 census</th>
                    <th scope="col" className="py-3 pr-3 text-right font-medium">Land area</th>
                    <th scope="col" className="py-3 text-right font-medium">Indicators with data</th>
                  </tr>
                </thead>
                <tbody>
                  {statesInRegion(r.slug).map((s) => {
                    const pop = stateIndicator(s.slug, "population-2006");
                    const area = stateIndicator(s.slug, "land-area");
                    return (
                      <tr key={s.slug} className="border-b border-line">
                        <th scope="row" className="py-3 pr-3 text-base font-semibold">
                          <Link href={`/markets/${s.slug}`} className="hover:text-brand hover:underline">
                            {s.isFct ? "FCT" : s.name}
                          </Link>
                        </th>
                        <td className="py-3 pr-3 text-muted">{s.capital}</td>
                        <td className="py-3 pr-3 text-right">{pop.status === "available" ? formatValue("people", pop.observation.value) : "Data unavailable"}</td>
                        <td className="py-3 pr-3 text-right">{area.status === "available" ? formatValue("km2", area.observation.value) : "Data unavailable"}</td>
                        <td className="py-3 text-right text-muted">
                          {coverageFor(s.slug)} of {stateIndicatorCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted">Population: NPC 2006 census (secondary copy). Land area: computed from GRID3 boundaries. Open a state for full sources.</p>
            </div>
          </div>
        </Section>
      ))}
      <ContactBand />
    </>
  );
}
