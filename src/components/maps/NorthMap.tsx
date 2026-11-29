// Static SVG map of the 19 northern states and the FCT, drawn from GRID3 boundaries
// (projected by scripts/build_geo.py). Renders on the server; each state links to its page.

import Link from "next/link";

import shapes from "@/data/generated/state-shapes.json";
import type { RegionSlug } from "@/data/geography";

const REGION_FILL: Record<RegionSlug, string> = {
  "north-west": "var(--color-nw)",
  "north-east": "var(--color-ne)",
  "north-central": "var(--color-nc)",
};

const REGION_ORDER: RegionSlug[] = ["north-west", "north-central", "north-east"];

interface Props {
  /** Dim other regions. */
  focusRegion?: RegionSlug;
  /** Highlight one state. */
  focusState?: string;
  labels?: boolean;
  animate?: boolean;
  linked?: boolean;
  className?: string;
  title?: string;
}

export function NorthMap({ focusRegion, focusState, labels = true, animate = false, linked = true, className = "", title = "Map of Northern Nigeria by region" }: Props) {
  const [, , w, h] = shapes.viewBox;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`${animate ? "map-draw" : ""} ${className}`} role="img" aria-labelledby="north-map-title">
      <title id="north-map-title">{title}</title>
      {shapes.shapes.map((s) => {
        const region = s.region as RegionSlug;
        const dim = (focusRegion && region !== focusRegion) || (focusState && s.slug !== focusState);
        const delay = REGION_ORDER.indexOf(region) * 180 + (s.label[0] / w) * 260;
        const path = (
          <path
            data-state={s.slug}
            d={s.d}
            fill={REGION_FILL[region]}
            fillOpacity={dim ? 0.12 : focusState === s.slug ? 1 : 0.86}
            stroke="#ffffff"
            strokeWidth={1.6}
            strokeLinejoin="round"
            style={animate ? { animationDelay: `${Math.round(delay)}ms` } : undefined}
            className="transition-[fill-opacity] duration-200 hover:fill-opacity-100"
          >
            <title>{s.name}</title>
          </path>
        );
        return linked ? (
          <Link key={s.slug} href={`/markets/${s.slug}`} aria-label={s.name}>
            {path}
          </Link>
        ) : (
          <g key={s.slug}>{path}</g>
        );
      })}
      {labels &&
        shapes.shapes.map((s) => {
          const region = s.region as RegionSlug;
          const dim = (focusRegion && region !== focusRegion) || (focusState && s.slug !== focusState);
          return (
            <text
              key={`l-${s.slug}`}
              x={s.label[0]}
              y={s.label[1]}
              textAnchor="middle"
              dominantBaseline="middle"
              pointerEvents="none"
              className="font-sans"
              fontSize={s.slug === "fct" ? 13 : 16}
              fontWeight={600}
              fill={dim ? "var(--color-muted)" : region === "north-central" ? "var(--color-ink)" : "#ffffff"}
            >
              {s.slug === "fct" ? "FCT" : s.name}
            </text>
          );
        })}
    </svg>
  );
}

export function RegionLegend() {
  const items: [RegionSlug, string][] = [
    ["north-west", "North West"],
    ["north-east", "North East"],
    ["north-central", "North Central"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      {items.map(([r, label]) => (
        <li key={r} className="flex items-center gap-2">
          <span aria-hidden className="inline-block h-3 w-3 rounded-sm" style={{ background: REGION_FILL[r] }} />
          {label}
        </li>
      ))}
    </ul>
  );
}
