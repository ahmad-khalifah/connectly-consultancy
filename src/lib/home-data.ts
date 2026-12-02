import { populationPhrase } from "@/components/evidence/Evidence";
import type { MapLayerMeta, MapStateValue } from "@/components/home/NorthMap";
import type { IntelPlace, IntelRow } from "@/components/home/HomeWidgets";
import { displayName, getRegion, getState } from "@/data/geography";
import { figure, stateSeries, VERIFICATION_LABEL } from "@/lib/evidence";

const MAP_INDICATOR = "women-bank-or-mobile-financial";

/** Values for the hero map. Empty when the series is not comparable across all 20 places. */
export function mapLayer(): { values: Record<string, MapStateValue>; meta: MapLayerMeta | null } {
  const s = stateSeries(MAP_INDICATOR);
  if (!s || !s.comparable || s.figures.length === 0) return { values: {}, meta: null };
  const values: Record<string, MapStateValue> = {};
  for (const f of s.figures) {
    const st = getState(f.observation.geo.id);
    const r = st && getRegion(st.region);
    if (st && r) values[st.slug] = { name: displayName(st), region: r.name, value: f.observation.value };
  }
  const first = s.figures[0];
  return {
    values,
    meta: {
      label: "Have a bank account or use a phone for financial transactions",
      population: populationPhrase(first),
      source: first.source.short,
      period: first.observation.referencePeriod,
      statusLabel: VERIFICATION_LABEL[first.observation.verification],
    },
  };
}

const CARD_STATES = ["kano", "kaduna", "fct", "plateau", "sokoto", "borno"];
const CARD_INDICATORS: [id: string, label: string][] = [
  ["women-bank-or-mobile-financial", "Bank account or phone-based transactions"],
  ["births-in-facility", "Births in a health facility"],
  ["children-basic-vaccines", "Children with basic vaccines"],
];

const GAPS: IntelRow[] = [
  { label: "Smartphone ownership", value: null, source: "Not published for single states in sources we hold", status: "Data gap flagged", tone: "gap" },
  { label: "Internet use", value: null, source: "Not published for single states in sources we hold", status: "Data gap flagged", tone: "gap" },
  { label: "Addressable users", value: null, source: "Needs field data on access, need and ability to pay", status: "Not estimated", tone: "gap" },
];

/** Rows for the Intelligence preview card: published state figures, then the gaps, named. */
export function intelligencePlaces(): IntelPlace[] {
  return CARD_STATES.flatMap((slug) => {
    const st = getState(slug);
    const r = st && getRegion(st.region);
    if (!st || !r) return [];
    const rows: IntelRow[] = CARD_INDICATORS.flatMap(([id, label]) => {
      const f = figure(id, "state", slug);
      if (!f) return [];
      const v = f.observation.verification;
      return [
        {
          label,
          value: `${f.observation.value}%`,
          source: `${f.source.short}, ${populationPhrase(f).replace(/ \(see.*\)$/, "")}`,
          status: VERIFICATION_LABEL[v],
          tone: v === "verified" || v === "cross-checked" ? "good" : "warn",
        } satisfies IntelRow,
      ];
    });
    return [{ slug, name: st.slug === "fct" ? "FCT" : st.name, region: r.name, rows: [...rows, ...GAPS] }];
  });
}
