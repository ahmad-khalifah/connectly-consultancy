"use client";

import { useState } from "react";

export interface PreviewTile {
  slug: string;
  name: string;
  region: string;
  value: number;
}

export interface PreviewLayer {
  id: string;
  /** Short tab label. */
  tab: string;
  /** Indicator label, e.g. "Women with a bank account or using a phone for financial transactions". */
  label: string;
  /** Who the percentage is of, e.g. "of women age 15–49". */
  population: string;
  source: string;
  period: string;
  statusLabel: string;
  statusNote: string;
  statusTone: "good" | "warn";
  tiles: PreviewTile[];
}

/**
 * Schematic layout of the 19 northern states and the FCT on a 7 × 4 grid, roughly where each
 * sits on the map. Each tile is one state, so no state's area distorts the comparison.
 */
const GRID: Record<string, [col: number, row: number, code: string]> = {
  sokoto: [1, 0, "SO"],
  katsina: [2, 0, "KT"],
  kano: [3, 0, "KN"],
  jigawa: [4, 0, "JI"],
  yobe: [5, 0, "YO"],
  borno: [6, 0, "BO"],
  kebbi: [0, 1, "KE"],
  zamfara: [1, 1, "ZA"],
  kaduna: [2, 1, "KD"],
  bauchi: [3, 1, "BA"],
  gombe: [4, 1, "GO"],
  adamawa: [5, 1, "AD"],
  niger: [1, 2, "NI"],
  fct: [2, 2, "FC"],
  plateau: [3, 2, "PL"],
  taraba: [4, 2, "TA"],
  kwara: [0, 3, "KW"],
  kogi: [1, 3, "KO"],
  nasarawa: [2, 3, "NA"],
  benue: [3, 3, "BE"],
};

const STEPS = [
  { min: 0, max: 20, bg: "#e6eee9", fg: "#13221d" },
  { min: 20, max: 40, bg: "#b7d1c4", fg: "#13221d" },
  { min: 40, max: 60, bg: "#78a993", fg: "#13221d" },
  { min: 60, max: 80, bg: "#2f6e57", fg: "#ffffff" },
  { min: 80, max: 101, bg: "#0e3b2e", fg: "#ffffff" },
];

const step = (v: number) => STEPS.find((s) => v >= s.min && v < s.max) ?? STEPS[0];

export function PlatformPreview({ layers, initialState = "kano" }: { layers: PreviewLayer[]; initialState?: string }) {
  const [layerId, setLayerId] = useState(layers[0]?.id);
  const [selected, setSelected] = useState(initialState);
  const layer = layers.find((l) => l.id === layerId) ?? layers[0];
  if (!layer) return null;
  const current = layer.tiles.find((t) => t.slug === selected) ?? layer.tiles[0];

  return (
    <figure className="overflow-hidden rounded-xl bg-paper text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)] ring-1 ring-black/5">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-mist px-4 py-3 sm:px-5">
        <p className="font-display text-[0.95rem] font-semibold">Connectly Intelligence</p>
        <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-ink">
          Preview<span className="hidden sm:inline"> with published data</span>
        </span>
      </div>

      <div className="px-4 pt-4 sm:px-5">
        <div role="group" aria-label="Choose an indicator" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {layers.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={l.id === layer.id}
              onClick={() => setLayerId(l.id)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                l.id === layer.id ? "bg-brand text-white" : "bg-mist text-ink/80 hover:bg-brand-soft"
              }`}
            >
              {l.tab}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          {layer.label}, {layer.population}. By state.
        </p>
      </div>

      <div className="px-4 pt-4 sm:px-5">
        <div role="group" aria-label={`States, ${layer.tab}`} className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {layer.tiles.map((t) => {
            const pos = GRID[t.slug];
            if (!pos) return null;
            const s = step(t.value);
            const isSel = t.slug === current?.slug;
            return (
              <button
                key={t.slug}
                type="button"
                aria-pressed={isSel}
                aria-label={`${t.name}, ${t.region}: ${t.value}%`}
                onClick={() => setSelected(t.slug)}
                style={{ gridColumnStart: pos[0] + 1, gridRowStart: pos[1] + 1, background: s.bg, color: s.fg }}
                className={`flex aspect-square flex-col justify-between rounded-[5px] p-1 text-left transition-transform sm:p-1.5 ${
                  isSel ? "z-10 scale-[1.06] ring-2 ring-accent ring-offset-1" : "hover:scale-[1.04]"
                }`}
              >
                <span className="text-[0.62rem] font-semibold leading-none sm:text-[0.68rem]">{pos[2]}</span>
                <span className="tabular text-[0.7rem] font-semibold leading-none sm:text-sm">{t.value}%</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-center gap-2 text-[0.7rem] text-muted" aria-hidden>
          <span>0%</span>
          <span className="flex h-2 flex-1 overflow-hidden rounded-full">
            {STEPS.map((s) => (
              <span key={s.min} className="flex-1" style={{ background: s.bg }} />
            ))}
          </span>
          <span>100%</span>
        </div>
      </div>

      {current && (
        <div className="m-4 rounded-lg border border-line p-4 sm:m-5" aria-live="polite">
          <p className="text-sm text-muted">
            {current.name} · {current.region}
          </p>
          <p className="mt-1 flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold tabular">{current.value}%</span>
            <span className="text-sm leading-snug">{layer.label}</span>
          </p>
        </div>
      )}

      <figcaption className="border-t border-line bg-mist px-4 py-3 text-xs text-muted sm:px-5">
        {layer.source}, {layer.period}.{" "}
        {layer.statusTone === "good" && (
          <>
            <span title={layer.statusNote} className="rounded bg-good-soft px-1.5 py-0.5 font-medium text-good">
              {layer.statusLabel}
            </span>{" "}
          </>
        )}
        All 20 places come from one survey, so they can be compared. Survey estimates for single states carry wider margins of error.
      </figcaption>
    </figure>
  );
}
