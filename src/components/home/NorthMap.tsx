"use client";

import { useState } from "react";

import MAP from "@/data/generated/north-map.json";

export interface MapStateValue {
  name: string;
  region: string;
  value: number;
}

export interface MapLayerMeta {
  label: string;
  population: string;
  source: string;
  period: string;
  statusLabel: string;
}

type Mode = "public" | "ground";

const [, , VW, VH] = MAP.viewBox.split(" ").map(Number);
const CITY_ORDER = ["kano", "kaduna", "abuja", "jos", "sokoto", "maiduguri"] as const;

/** Pale field tints for the published value: a survey sheet, not a heat map. */
function tint(v: number | undefined) {
  if (v === undefined) return "var(--color-map-blank)";
  if (v < 15) return "var(--color-map-0)";
  if (v < 30) return "var(--color-map-1)";
  if (v < 50) return "var(--color-map-2)";
  return "var(--color-map-3)";
}

/**
 * Northern Nigeria drawn as a survey sheet: real GRID3 state boundaries for the 19 northern
 * states and the FCT, six cities pinned, and a record card for the selected city.
 * "Published data" tints each state by a published survey figure; "Our field layer" shows
 * where Connectly's own field records will sit, and says plainly that none are published yet.
 */
export function NorthMap({ values, meta }: { values: Record<string, MapStateValue>; meta: MapLayerMeta | null }) {
  const [mode, setMode] = useState<Mode>(meta ? "public" : "ground");
  const [city, setCity] = useState<(typeof CITY_ORDER)[number]>("kano");
  const c = MAP.cities[city];
  const st = values[c.state];
  const ground = mode === "ground";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
      <div className="survey-sheet rounded-[10px] border border-line p-3 sm:p-5">
        <div role="radiogroup" aria-label="Map layer" className="inline-flex rounded-md border border-line bg-paper p-1">
          {(
            [
              ["public", "Published data"],
              ["ground", "Our field layer"],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              disabled={m === "public" && !meta}
              onClick={() => setMode(m)}
              className={`min-h-11 whitespace-nowrap rounded px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${mode === m ? "bg-ink text-paper" : "text-ink hover:bg-mist"}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <svg viewBox={MAP.viewBox} className="block h-auto w-full" role="img" aria-label={ground ? "Survey map of Northern Nigeria with planned field record locations" : `Survey map of Northern Nigeria shaded by ${meta?.label ?? "published data"}`}>
            {Object.entries(MAP.states).map(([slug, d]) => (
              <path key={slug} d={d} strokeOpacity={0.45} strokeWidth={1.1} style={{ fill: ground ? "var(--color-map-blank)" : tint(values[slug]?.value), stroke: "var(--color-ink)", transition: "fill 300ms" }} />
            ))}
            {/* The selected state, edged like a title plan. */}
            <path d={MAP.states[c.state as keyof typeof MAP.states]} fill="none" strokeWidth={3.5} strokeLinejoin="round" style={{ stroke: "var(--color-accent)" }} />
            {ground &&
              CITY_ORDER.map((k) => {
                const [x, y] = MAP.cities[k].xy;
                return <circle key={k} cx={x} cy={y} r={34} fill="none" strokeWidth={1.5} strokeDasharray="5 6" style={{ stroke: "var(--color-ink)" }} />;
              })}
          </svg>
          {CITY_ORDER.map((k, i) => {
            const m = MAP.cities[k];
            const [x, y] = m.xy;
            const sel = k === city;
            // Maiduguri sits on the eastern edge, so its tag goes above and to the left of the pin.
            const left = k === "maiduguri";
            const v = values[m.state]?.value;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={sel}
                aria-label={`${m.name}${!ground && v !== undefined ? `, ${values[m.state].name} ${v}%` : ""}`}
                onClick={() => setCity(k)}
                style={{ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%`, animationDelay: `${i * 90}ms` }}
                className={`pin-land absolute flex ${left ? "-translate-x-[calc(100%-6px)] -translate-y-[calc(100%-6px)] flex-col-reverse items-end gap-1" : "-translate-x-[6px] -translate-y-1/2 items-center gap-1.5"}`}
              >
                <span className={`block h-3 w-3 shrink-0 rounded-full border-2 ${sel ? "border-ink bg-accent" : "border-paper bg-ink"}`} />
                <span className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[0.75rem] font-medium leading-tight ${sel ? "bg-ink text-paper" : "bg-paper/90 text-ink ring-1 ring-line"}`}>
                  {m.name}
                  {!ground && v !== undefined && <span className="num hidden sm:inline"> {v}%</span>}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[0.8125rem] text-muted">Boundaries: GRID3 (CC BY 4.0). Tap a city to open its record.</p>
      </div>

      {/* The record card for the selected city. */}
      <article className="overflow-hidden rounded-[14px] bg-paper shadow-[0_0_0_1px_var(--color-ink),0_24px_44px_-20px_var(--color-lift)]" aria-live="polite">
        <header className="flex items-baseline justify-between gap-3 bg-ink px-4 py-3 text-paper">
          <h3 className="text-[1.375rem] tracking-[-0.02em] text-paper">{c.name}</h3>
          <p className="text-[0.8125rem] text-paper/80">{st ? `${st.name}, ${st.region}` : ""}</p>
        </header>
        <dl className="notebook grid grid-cols-2">
          <div className="col-span-2 border-b border-ink px-4 py-3">
            <dt className="text-[0.8125rem] font-medium text-muted">{ground ? "Connectly field records" : meta?.label}</dt>
            <dd className="mt-1">
              {ground ? (
                <span className="text-lg font-medium">None published yet</span>
              ) : st && meta ? (
                <>
                  <span className="num text-[2.75rem] leading-none tracking-[-0.03em]">{st.value}%</span>
                  <span className="mt-1 block text-sm text-muted">{meta.population}, state estimate</span>
                </>
              ) : null}
            </dd>
          </div>
          {[
            ["Source", ground ? "Our campaigns, with consent" : meta ? `${meta.source}, ${meta.period}` : ""],
            ["Check", ground ? "In development" : meta ? meta.statusLabel : ""],
            ["Field coverage", ground ? "In development" : "Not in this layer"],
            ["90-day retention", "Not measured yet"],
          ].map(([k, v], i) => (
            <div key={k} className={`px-4 py-3 ${i % 2 === 0 ? "border-r border-ink" : ""} ${i < 2 ? "border-b border-ink" : ""}`}>
              <dt className="text-[0.8125rem] font-medium text-muted">{k}</dt>
              <dd className="mt-0.5 text-[0.9375rem] font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}
