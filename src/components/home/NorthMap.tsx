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

/** Fill for a state on the dark panel: brighter green for a higher published value. */
function fill(v: number | undefined) {
  if (v === undefined) return "#123f32";
  if (v < 15) return "#14473a";
  if (v < 30) return "#1d5a48";
  if (v < 50) return "#2f7259";
  return "#4f8f76";
}

/**
 * The hero map: real GRID3 state boundaries for the 19 northern states and the FCT, with six
 * cities. "Public data" colours each state by a published survey figure. "Connectly ground
 * layer" shows where field data will appear, and says plainly that none is published yet.
 */
export function NorthMap({ values, meta }: { values: Record<string, MapStateValue>; meta: MapLayerMeta | null }) {
  const [mode, setMode] = useState<Mode>(meta ? "public" : "ground");
  const [city, setCity] = useState<(typeof CITY_ORDER)[number]>("kano");
  const c = MAP.cities[city];
  const st = values[c.state];
  const ground = mode === "ground";

  return (
    <div className="rounded-xl border border-cream/10 bg-brand p-3 sm:p-5">
      <div role="radiogroup" aria-label="Map layer" className="grid grid-cols-2 gap-1 rounded-lg bg-brand-deep p-1">
        {(
          [
            ["public", "Public / macro data"],
            ["ground", "Connectly ground layer"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            disabled={m === "public" && !meta}
            onClick={() => setMode(m)}
            className={`rounded-md px-2 py-2 text-[0.8rem] font-semibold transition-colors sm:text-sm ${mode === m ? "bg-cream text-brand-deep" : "text-cream/80 hover:text-cream"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="relative mt-3">
        <svg viewBox={MAP.viewBox} className="map-draw block h-auto w-full" role="img" aria-label={ground ? "Map of Northern Nigeria with planned field data locations" : `Map of Northern Nigeria coloured by ${meta?.label ?? "published data"}`}>
          {Object.entries(MAP.states).map(([slug, d], i) => (
            <path
              key={slug}
              d={d}
              data-state={slug}
              fill={ground ? "#0f4033" : fill(values[slug]?.value)}
              stroke={slug === c.state ? "#f08a45" : "rgba(245,239,228,0.28)"}
              strokeWidth={slug === c.state ? 3 : 1.2}
              style={{ animationDelay: `${i * 25}ms`, transition: "fill 300ms" }}
            />
          ))}
          {ground &&
            CITY_ORDER.map((k) => {
              const [x, y] = MAP.cities[k].xy;
              return <circle key={k} cx={x} cy={y} r={38} fill="none" stroke="#f08a45" strokeWidth={2} strokeDasharray="6 7" opacity={0.85} />;
            })}
        </svg>
        {CITY_ORDER.map((k) => {
          const m = MAP.cities[k];
          const [x, y] = m.xy;
          const sel = k === city;
          // Maiduguri sits at the eastern edge, so its label goes above and to the left of the dot.
          const above = k === "maiduguri";
          const v = values[m.state]?.value;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={sel}
              aria-label={`${m.name}${!ground && v !== undefined ? `, ${values[m.state].name} ${v}%` : ""}`}
              onClick={() => setCity(k)}
              style={{ left: `${(x / VW) * 100}%`, top: `${(y / VH) * 100}%` }}
              className={`group absolute flex ${above ? "-translate-x-[calc(100%-7px)] -translate-y-[calc(100%-7px)] flex-col-reverse items-end gap-1" : "-translate-x-[7px] -translate-y-1/2 items-center gap-1.5"}`}
            >
              <span className={`block h-3.5 w-3.5 shrink-0 rounded-full border-2 ${sel ? "border-cream bg-accent-light" : ground ? "border-accent-light bg-brand-deep" : "border-cream/80 bg-cream/90"}`} />
              <span className={`mono whitespace-nowrap rounded px-1 py-0.5 text-[0.6rem] sm:text-[0.68rem] ${sel ? "bg-cream text-brand-deep" : "bg-brand-deep/80 text-cream"}`}>
                {m.name}
                {!ground && v !== undefined && <span className="hidden sm:inline"> {v}%</span>}
              </span>
            </button>
          );
        })}
        {ground && (
          <p className="mono absolute inset-x-0 bottom-1 mx-auto w-fit max-w-[92%] rounded bg-brand-deep/90 px-2 py-1 text-center text-[0.6rem] text-accent-light sm:text-[0.68rem]">
            In development · no field data published yet
          </p>
        )}
      </div>

      <div className="mt-3 rounded-lg bg-brand-deep p-4" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-lg font-bold text-cream">{c.name}</p>
          <p className="mono text-[0.68rem] text-cream/75">{st ? `${st.name} · ${st.region}` : ""}</p>
        </div>
        {!ground && meta && st && (
          <p className="mt-2 text-sm text-cream/85">
            <span className="font-display text-2xl font-bold text-accent-light tabular">{st.value}%</span> {meta.label.toLowerCase()}, {meta.population}. State estimate.
          </p>
        )}
        {ground && <p className="mt-2 text-sm text-cream/85">Verified points from Connectly campaigns will appear here: sign-ups, first use and who is still active, by town.</p>}
        <dl className="mt-3 grid grid-cols-1 gap-px overflow-hidden rounded-md bg-cream/10 sm:grid-cols-3">
          {[
            ["Data confidence", ground ? "No field points yet" : meta ? `Survey · ${meta.statusLabel}` : "—"],
            ["Field coverage", ground ? "In development" : "Not in this layer"],
            ["90-day retention", ground ? "Reported per campaign" : "Not measured yet"],
          ].map(([k, v]) => (
            <div key={k} className="bg-brand-deep px-3 py-2">
              <dt className="mono text-[0.62rem] text-cream/75">{k}</dt>
              <dd className="mt-0.5 text-[0.8rem] font-medium text-cream">{v}</dd>
            </div>
          ))}
        </dl>
        {!ground && meta && (
          <p className="mt-3 text-[0.7rem] text-cream/75">
            {meta.source}, {meta.period}. Boundaries: GRID3 (CC BY 4.0).
          </p>
        )}
      </div>
    </div>
  );
}
