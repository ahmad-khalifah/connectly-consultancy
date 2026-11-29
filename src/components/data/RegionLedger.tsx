import Link from "next/link";

import { REGIONS, statesInRegion } from "@/data/geography";
import { SOURCES } from "@/data/sources";
import { formatValue, nationalIndicator, regionSum } from "@/lib/indicators";

/** Region totals built from state observations. A total is only shown if every state has a value. */
export function RegionLedger() {
  const rows = REGIONS.map((r) => ({
    region: r,
    states: statesInRegion(r.slug).filter((s) => !s.isFct).length,
    fct: statesInRegion(r.slug).some((s) => s.isFct),
    pop: regionSum(r.slug, "population-2006"),
    area: regionSum(r.slug, "land-area"),
    lgas: regionSum(r.slug, "lga-count"),
  }));
  const sum = (k: "pop" | "area" | "lgas") => (rows.every((r) => r[k] !== null) ? rows.reduce((a, r) => a + (r[k] as number), 0) : null);
  const totalPop = sum("pop");
  const national = nationalIndicator("population-2006");
  const share = totalPop && national.status === "available" ? totalPop / national.observation.value : null;

  const cell = (v: number | null, unit: "people" | "km2" | "count") => (v === null ? <span className="text-muted">Data unavailable</span> : formatValue(unit, v));

  return (
    <figure>
      <div className="overflow-x-auto">
        <table className="tabular w-full min-w-[560px] border-collapse text-left">
          <caption className="sr-only">Northern Nigeria by region: states, 2006 census population, land area and local government areas</caption>
          <thead>
            <tr className="border-b-2 border-ink text-sm text-muted">
              <th scope="col" className="py-3 pr-4 font-medium">Region</th>
              <th scope="col" className="py-3 pr-4 text-right font-medium">States</th>
              <th scope="col" className="py-3 pr-4 text-right font-medium">Population, 2006 census</th>
              <th scope="col" className="py-3 pr-4 text-right font-medium">Land area</th>
              <th scope="col" className="py-3 text-right font-medium">LGAs</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.region.slug} className="border-b border-line">
                <th scope="row" className="py-4 pr-4 font-display text-lg font-semibold">
                  <Link href={`/markets#${r.region.slug}`} className="hover:text-brand">
                    {r.region.name}
                  </Link>
                </th>
                <td className="py-4 pr-4 text-right">{r.fct ? `${r.states} + FCT` : r.states}</td>
                <td className="py-4 pr-4 text-right">{cell(r.pop, "people")}</td>
                <td className="py-4 pr-4 text-right">{cell(r.area, "km2")}</td>
                <td className="py-4 text-right">{cell(r.lgas, "count")}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <th scope="row" className="py-4 pr-4">Northern Nigeria</th>
              <td className="py-4 pr-4 text-right">{rows.reduce((a, r) => a + r.states, 0)} + FCT</td>
              <td className="py-4 pr-4 text-right">{cell(totalPop, "people")}</td>
              <td className="py-4 pr-4 text-right">{cell(sum("area"), "km2")}</td>
              <td className="py-4 text-right">{cell(sum("lgas"), "count")}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <figcaption className="mt-4 max-w-3xl text-sm text-muted">
        {share !== null && (
          <>
            In the 2006 census, these 19 states and the FCT held {(share * 100).toFixed(1)}% of Nigeria’s counted population.{" "}
          </>
        )}
        Population: {SOURCES["npc-census-2006"].publisher}, 2006 census (state totals from a secondary copy; see{" "}
        <Link href="/methodology" className="text-indigo underline-offset-2 hover:underline">
          methodology
        </Link>
        ). Land area: computed from {SOURCES["grid3-adm1"].publisher.split(",")[0]} boundaries. LGAs: Constitution, First Schedule (FCT area councils included). The census is the last full count; it is not a current population figure.
      </figcaption>
    </figure>
  );
}
