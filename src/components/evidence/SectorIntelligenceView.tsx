import { CoverageNote, PlaceBars, StatCard } from "@/components/evidence/Evidence";
import { SOURCES } from "@/data/evidence/sources";
import type { RegionSlug } from "@/data/geography";
import { sectorIntelligence } from "@/data/sectors";
import { formatPeople, nationalFigures, projectedPopulation, stateSeries, zoneSeries, type Series } from "@/lib/evidence";

/** Everything Connectly can show, from published sources, for one sector. Adapts to the evidence. */
export function SectorIntelligenceView({ sector, region, maxNational = 6 }: { sector: string; region?: RegionSlug; maxNational?: number }) {
  const config = sectorIntelligence(sector);
  if (!config) return null;
  const nationalFigs = nationalFigures(config.national).slice(0, maxNational);
  const zones = config.zone.map(zoneSeries).filter((s): s is Series => s !== null);
  const states = config.state.map((id) => stateSeries(id, region)).filter((s): s is Series => s !== null);
  const pop = config.ageBand ? projectedPopulation(config.ageBand) : null;

  return (
    <div className="space-y-14">
      {nationalFigs.length > 0 && (
        <section aria-labelledby={`${sector}-national`}>
          <h3 id={`${sector}-national`} className="text-xl font-semibold">
            Nigeria-wide indicators
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-muted">National figures. They describe the whole country and are not figures for any northern state or region.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nationalFigs.map((f) => (
              <StatCard key={f.indicator.id} f={f} />
            ))}
            {pop && (
              <div className="flex h-full flex-col rounded-lg border border-line bg-paper p-5">
                <p className="font-display text-[2rem] font-semibold leading-none tracking-tight tabular">{formatPeople(pop.total)}</p>
                <p className="mt-3 font-medium">People aged {pop.band.label}, projected for 2022</p>
                <p className="mt-1 text-sm text-muted">Nigeria. A projection from the 2006 census, not a current count, and not a number of customers.</p>
                <details className="mt-auto pt-4 text-xs text-muted">
                  <summary className="cursor-pointer text-pine hover:underline">Source and method</summary>
                  <p className="mt-2">
                    {pop.method} Source:{" "}
                    <a className="text-pine underline" href={SOURCES["nbs-dsb-2022"].url} target="_blank" rel="noopener noreferrer">
                      {pop.source.title}
                    </a>
                    , {pop.source.publisher}.
                  </p>
                </details>
              </div>
            )}
          </div>
        </section>
      )}

      {zones.map((s) => (
        <section key={s.indicator.id} aria-label={`${s.indicator.label} by region`}>
          <h3 className="text-xl font-semibold">{s.indicator.label}, by region</h3>
          <div className="mt-5 max-w-2xl">
            <PlaceBars series={s} color="var(--color-accent)" />
          </div>
        </section>
      ))}

      {states.map((s) => (
        <section key={s.indicator.id} aria-label={`${s.indicator.label} by state`}>
          <h3 className="text-xl font-semibold">{s.indicator.label}, by state</h3>
          <div className="mt-5">
            <PlaceBars series={s} groupByRegion={!region} />
          </div>
        </section>
      ))}

      <CoverageNote wanted={config.wanted} />
    </div>
  );
}
