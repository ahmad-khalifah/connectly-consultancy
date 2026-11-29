"use client";

import { useState } from "react";

import { SectorIntelligenceView } from "@/components/evidence/SectorIntelligenceView";
import { INDUSTRIES } from "@/content/industries";
import { REGIONS, statesInRegion, type RegionSlug } from "@/data/geography";

export function RegionalComparison({ initialSector = "fintech" }: { initialSector?: string }) {
  const [sector, setSector] = useState(initialSector);
  const [region, setRegion] = useState<RegionSlug | "all">("all");

  return (
    <div>
      <div className="flex flex-col gap-5 rounded-xl border border-line bg-paper p-5 lg:flex-row lg:items-end lg:justify-between">
        <label className="block text-sm">
          <span className="block font-medium">Your sector</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="field mt-1 sm:w-72">
            {INDUSTRIES.map((i) => (
              <option key={i.slug} value={i.slug}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span id="region-label" className="block text-sm font-medium">
            Region
          </span>
          <div role="radiogroup" aria-labelledby="region-label" className="mt-1 flex flex-wrap gap-1 rounded-md bg-mist p-1">
            {([["all", "All three regions"], ...REGIONS.map((r) => [r.slug, r.name])] as [RegionSlug | "all", string][]).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={region === k}
                onClick={() => setRegion(k)}
                className={`whitespace-nowrap rounded px-3 py-1.5 text-sm font-medium ${region === k ? "bg-brand text-white" : "text-ink hover:bg-paper"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {region !== "all" && (
        <p className="mt-4 text-sm text-muted">
          {REGIONS.find((r) => r.slug === region)?.name}: {statesInRegion(region).map((s) => (s.isFct ? "FCT" : s.name)).join(", ")}. State charts below show only this region; national and regional figures are unchanged.
        </p>
      )}
      <div className="mt-10" aria-live="polite">
        <SectorIntelligenceView key={`${sector}-${region}`} sector={sector} region={region === "all" ? undefined : region} maxNational={9} />
      </div>
    </div>
  );
}
