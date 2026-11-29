// Regions and states covered by the site. Names, capitals and region membership are
// administrative facts; every *statistic* lives in observations.ts with its source.

import derived from "./generated/state-derived.json";

export type RegionSlug = "north-west" | "north-east" | "north-central";

export interface Region {
  slug: RegionSlug;
  name: string;
  short: string;
  summary: string;
}

export const REGIONS: Region[] = [
  {
    slug: "north-west",
    name: "North West",
    short: "NW",
    summary: "Seven states, including Kano and Kaduna, two of the region's largest commercial centres.",
  },
  {
    slug: "north-east",
    name: "North East",
    short: "NE",
    summary: "Six states stretching from Taraba and Adamawa in the south to Borno and Yobe in the far north-east.",
  },
  {
    slug: "north-central",
    name: "North Central",
    short: "NC",
    summary: "Six states and the Federal Capital Territory, linking the far north with the south of the country.",
  },
];

export interface State {
  slug: string;
  name: string;
  /** Name as written in running text, e.g. "Kano State", "the FCT". */
  longName: string;
  capital: string;
  region: RegionSlug;
  iso: string;
  isFct: boolean;
}

const BASE: Omit<State, "iso" | "longName" | "isFct">[] = [
  { slug: "kano", name: "Kano", capital: "Kano", region: "north-west" },
  { slug: "kaduna", name: "Kaduna", capital: "Kaduna", region: "north-west" },
  { slug: "katsina", name: "Katsina", capital: "Katsina", region: "north-west" },
  { slug: "kebbi", name: "Kebbi", capital: "Birnin Kebbi", region: "north-west" },
  { slug: "jigawa", name: "Jigawa", capital: "Dutse", region: "north-west" },
  { slug: "sokoto", name: "Sokoto", capital: "Sokoto", region: "north-west" },
  { slug: "zamfara", name: "Zamfara", capital: "Gusau", region: "north-west" },
  { slug: "adamawa", name: "Adamawa", capital: "Yola", region: "north-east" },
  { slug: "bauchi", name: "Bauchi", capital: "Bauchi", region: "north-east" },
  { slug: "borno", name: "Borno", capital: "Maiduguri", region: "north-east" },
  { slug: "gombe", name: "Gombe", capital: "Gombe", region: "north-east" },
  { slug: "taraba", name: "Taraba", capital: "Jalingo", region: "north-east" },
  { slug: "yobe", name: "Yobe", capital: "Damaturu", region: "north-east" },
  { slug: "benue", name: "Benue", capital: "Makurdi", region: "north-central" },
  { slug: "kogi", name: "Kogi", capital: "Lokoja", region: "north-central" },
  { slug: "kwara", name: "Kwara", capital: "Ilorin", region: "north-central" },
  { slug: "nasarawa", name: "Nasarawa", capital: "Lafia", region: "north-central" },
  { slug: "niger", name: "Niger", capital: "Minna", region: "north-central" },
  { slug: "plateau", name: "Plateau", capital: "Jos", region: "north-central" },
  { slug: "fct", name: "FCT", capital: "Abuja", region: "north-central" },
];

type DerivedStates = Record<string, { iso: string; areaKm2: number; neighbours: string[] }>;
const D = derived.states as DerivedStates;

export const STATES: State[] = BASE.map((s) => ({
  ...s,
  iso: D[s.slug].iso,
  isFct: s.slug === "fct",
  longName: s.slug === "fct" ? "the Federal Capital Territory" : `${s.name} State`,
}));

export function getState(slug: string): State | undefined {
  return STATES.find((s) => s.slug === slug);
}

export function getRegion(slug: string): Region | undefined {
  return REGIONS.find((r) => r.slug === slug);
}

export function statesInRegion(region: RegionSlug): State[] {
  return STATES.filter((s) => s.region === region);
}

/** States sharing a border, derived from GRID3 polygons by scripts/build_geo.py. */
export function neighboursOf(slug: string): State[] {
  return (D[slug]?.neighbours ?? []).map((n) => getState(n)).filter((s): s is State => Boolean(s));
}

export function displayName(s: State): string {
  return s.isFct ? "Federal Capital Territory" : s.name;
}
