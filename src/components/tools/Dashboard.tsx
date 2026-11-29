"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";

import { BarList } from "@/components/data/charts";
import { IndicatorCard } from "@/components/data/IndicatorCard";
import type { Choropleth } from "@/components/maps/DashboardMap";
import { NorthMap } from "@/components/maps/NorthMap";
import { Notice } from "@/components/ui/primitives";
import derived from "@/data/generated/state-derived.json";
import { displayName, getState, REGIONS, STATES, type RegionSlug } from "@/data/geography";
import { GROUP_LABELS, INDICATORS, type IndicatorGroup } from "@/data/indicators";
import { OBSERVATIONS } from "@/data/observations";
import { SOURCES } from "@/data/sources";
import { formatCompact, formatValue, stateIndicator, valuesByState } from "@/lib/indicators";

const DashboardMap = dynamic(() => import("@/components/maps/DashboardMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-muted" role="status">
      Loading map…
    </div>
  ),
});

type Scope = "all" | RegionSlug;
const BBOX = derived.states as Record<string, { bbox: number[] }>;
const SEQ = ["#e3e6f2", "#b6bdde", "#8792c4", "#5464a3", "#22306b"];

function boundsFor(slugs: string[]): [number, number, number, number] {
  const b = slugs.map((s) => BBOX[s].bbox);
  return [Math.min(...b.map((x) => x[0])), Math.min(...b.map((x) => x[1])), Math.max(...b.map((x) => x[2])), Math.max(...b.map((x) => x[3]))];
}

/** Five classes split at quantiles of the visible values. */
function classes(values: number[]): number[] {
  const v = [...values].sort((a, b) => a - b);
  if (v.length < 2) return [];
  const q = [0.2, 0.4, 0.6, 0.8].map((p) => v[Math.min(v.length - 1, Math.floor(p * v.length))]);
  return q.filter((x, i) => i === 0 || x > q[i - 1]);
}

const AVAILABLE_IDS = new Set(OBSERVATIONS.filter((o) => o.geography.level === "state").map((o) => o.indicatorId));
const GROUPS: IndicatorGroup[] = ["people", "connectivity", "economy", "services", "geography"];

export function Dashboard({ initialState }: { initialState?: string }) {
  const initial = initialState ? getState(initialState) : undefined;
  const [scope, setScope] = useState<Scope>(initial ? initial.region : "all");
  const [selected, setSelected] = useState<string | null>(initial?.slug ?? null);
  const [indicatorId, setIndicatorId] = useState("population-2006");
  const [mapFailed, setMapFailed] = useState(false);

  const visible = useMemo(() => STATES.filter((s) => scope === "all" || s.region === scope).map((s) => s.slug), [scope]);
  const indicator = INDICATORS.find((i) => i.id === indicatorId)!;
  const values = useMemo(() => valuesByState(indicatorId), [indicatorId]);

  const choropleth: Choropleth | null = useMemo(() => {
    const vis = visible.filter((s) => values.has(s)).map((s) => values.get(s)!);
    if (!vis.length) return null;
    const stops = classes(vis);
    return {
      values: Object.fromEntries(visible.filter((s) => values.has(s)).map((s) => [s, values.get(s)!])),
      stops,
      colors: SEQ.slice(SEQ.length - stops.length - 1),
      format: (v: number) => formatValue(indicator.unit, v),
      label: indicator.label,
    };
  }, [visible, values, indicator]);

  const bounds = useMemo(() => boundsFor(visible), [visible]);
  const bars = visible
    .filter((s) => values.has(s))
    .map((s) => ({ key: s, label: displayName(getState(s)!).replace("Federal Capital Territory", "FCT"), value: values.get(s)! }))
    .sort((a, b) => b.value - a.value);
  const missing = visible.filter((s) => !values.has(s));
  const sel = selected ? getState(selected) : undefined;
  const firstObs = OBSERVATIONS.find((o) => o.indicatorId === indicatorId && o.geography.level === "state");

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:justify-between">
        <div role="tablist" aria-label="Region" className="inline-flex max-w-full shrink-0 gap-1 self-start overflow-x-auto rounded-md border border-line bg-paper p-1 lg:self-end">
          {([["all", "All of the north"], ...REGIONS.map((r) => [r.slug, r.name])] as [Scope, string][]).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={scope === k}
              onClick={() => {
                setScope(k);
                if (selected && k !== "all" && getState(selected)?.region !== k) setSelected(null);
              }}
              className={`whitespace-nowrap rounded px-3 py-1.5 text-sm font-medium ${scope === k ? "bg-indigo text-white" : "text-ink hover:bg-mist"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block text-sm">
            <span className="block font-medium">Indicator on map</span>
            <select value={indicatorId} onChange={(e) => setIndicatorId(e.target.value)} className="field mt-1 sm:w-72">
              {GROUPS.map((g) => (
                <optgroup key={g} label={GROUP_LABELS[g]}>
                  {INDICATORS.filter((i) => i.group === g).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.label}
                      {AVAILABLE_IDS.has(i.id) ? "" : " (data unavailable)"}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="block font-medium">State</span>
            <select value={selected ?? ""} onChange={(e) => setSelected(e.target.value || null)} className="field mt-1 sm:w-52">
              <option value="">Choose a state</option>
              {visible.map((s) => (
                <option key={s} value={s}>
                  {displayName(getState(s)!)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Map */}
        <div className="overflow-hidden rounded-lg border border-line bg-mist">
          <div className="h-[420px] sm:h-[520px]">
            {mapFailed ? (
              <div className="flex h-full flex-col p-4">
                <Notice tone="warn">The interactive map could not load in this browser, so a simplified map is shown. All figures are still available below.</Notice>
                <NorthMap focusRegion={scope === "all" ? undefined : scope} focusState={selected ?? undefined} className="mt-3 h-full w-full" />
              </div>
            ) : (
              <DashboardMap bounds={bounds} selected={selected} visible={visible} choropleth={choropleth} onSelect={setSelected} onError={() => setMapFailed(true)} />
            )}
          </div>
          <div className="border-t border-line bg-paper px-4 py-3 text-xs text-muted">
            {choropleth ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="font-medium text-ink">{indicator.label}</span>
                <span className="flex items-center gap-1">
                  {choropleth.colors.map((c, i) => (
                    <span key={c} className="flex items-center gap-1">
                      <span aria-hidden className="inline-block h-3 w-5 rounded-sm" style={{ background: c }} />
                      <span className="tabular">{i === 0 ? `< ${formatCompact(choropleth.stops[0] ?? 0)}` : i === choropleth.colors.length - 1 ? `≥ ${formatCompact(choropleth.stops[i - 1])}` : `${formatCompact(choropleth.stops[i - 1])}+`}</span>
                    </span>
                  ))}
                </span>
                <span className="flex items-center gap-1">
                  <span aria-hidden className="inline-block h-3 w-5 rounded-sm bg-line" /> Data unavailable
                </span>
              </div>
            ) : (
              <p>
                <span className="font-medium text-ink">{indicator.label}: data unavailable for every state.</span> The map shows boundaries only. {indicator.candidateSources && `Possible sources: ${indicator.candidateSources.join("; ")}.`}
              </p>
            )}
          </div>
        </div>

        {/* Selected state */}
        <aside aria-live="polite" className="rounded-lg border border-line bg-paper p-5">
          {sel ? (
            <>
              <p className="text-sm text-muted">{REGIONS.find((r) => r.slug === sel.region)?.name}</p>
              <h2 className="text-2xl font-semibold">{displayName(sel)}</h2>
              <p className="text-sm text-muted">Capital: {sel.capital}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {["population-2006", "population-density-2006", "land-area", "lga-count"].map((id) => (
                  <IndicatorCard key={id} result={stateIndicator(sel.slug, id)} compact />
                ))}
              </div>
              <p className="mt-4 text-sm text-muted">
                {INDICATORS.length - INDICATORS.filter((i) => stateIndicator(sel.slug, i.id).status === "available").length} of {INDICATORS.length} indicators have no sourced data yet.
              </p>
              <Link href={`/markets/${sel.slug}`} className="mt-4 inline-block font-semibold text-brand underline-offset-4 hover:underline">
                Full profile for {displayName(sel)}
              </Link>
            </>
          ) : (
            <div className="flex h-full flex-col justify-center">
              <h2 className="text-xl font-semibold">Select a state</h2>
              <p className="mt-2 text-muted">Click a state on the map or choose one from the list to see its indicators and sources.</p>
            </div>
          )}
        </aside>
      </div>

      {/* Ranking and coverage */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="ranking-h" className="rounded-lg border border-line bg-paper p-5">
          <h2 id="ranking-h" className="text-lg font-semibold">
            {indicator.label}: {scope === "all" ? "all northern states" : REGIONS.find((r) => r.slug === scope)?.name}
          </h2>
          {bars.length ? (
            <div className="mt-4">
              <BarList
                data={bars}
                format={(v) => formatValue(indicator.unit, v)}
                highlight={selected ?? undefined}
                caption={firstObs ? `Source: ${SOURCES[firstObs.sourceId].publisher}. ${firstObs.period}. Open a state for full provenance.` : undefined}
              />
              {missing.length > 0 && <p className="mt-3 text-sm text-muted">Data unavailable for: {missing.map((s) => displayName(getState(s)!)).join(", ")}.</p>}
            </div>
          ) : (
            <p className="mt-3 text-muted">Data unavailable. We do not yet hold a sourced state-level dataset for this indicator.</p>
          )}
        </section>
        <section aria-labelledby="coverage-h" className="rounded-lg border border-line bg-paper p-5">
          <h2 id="coverage-h" className="text-lg font-semibold">
            Data coverage
          </h2>
          <p className="mt-1 text-sm text-muted">Indicators with a sourced state-level dataset loaded.</p>
          <ul className="mt-4 space-y-1.5 text-sm">
            {INDICATORS.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <button type="button" onClick={() => setIndicatorId(i.id)} className={`text-left hover:text-brand ${i.id === indicatorId ? "font-semibold" : ""}`}>
                  {i.label}
                </button>
                <span className={AVAILABLE_IDS.has(i.id) ? "text-good" : "text-muted"}>{AVAILABLE_IDS.has(i.id) ? "Loaded" : "Unavailable"}</span>
              </li>
            ))}
          </ul>
          <Link href="/methodology" className="mt-4 inline-block text-sm text-indigo hover:underline">
            Sources and methodology
          </Link>
        </section>
      </div>
    </div>
  );
}
