import { populationPhrase } from "@/components/evidence/Evidence";
import type { PreviewLayer } from "@/components/platform/PlatformPreview";
import { displayName, getRegion, getState } from "@/data/geography";
import { stateSeries, VERIFICATION_LABEL, VERIFICATION_TEXT } from "@/lib/evidence";

/** State indicators shown in the platform preview, with their short tab labels. */
const PREVIEW_INDICATORS: [id: string, tab: string][] = [
  ["women-bank-or-mobile-financial", "Finance"],
  ["births-in-facility", "Facility births"],
  ["births-skilled-provider", "Skilled birth care"],
  ["children-basic-vaccines", "Basic vaccines"],
];

/**
 * Layers for the preview. A layer is included only when every northern state and the FCT has a
 * publishable figure from the same source (the series is comparable); otherwise it is left out.
 */
export function previewLayers(): PreviewLayer[] {
  return PREVIEW_INDICATORS.flatMap(([id, tab]) => {
    const s = stateSeries(id);
    if (!s || !s.comparable || s.figures.length === 0) return [];
    const first = s.figures[0];
    // Show the weakest status in the layer, so a mix is never presented as fully checked.
    const order = ["secondary", "transcribed", "cross-checked", "verified"] as const;
    const v = s.figures.map((f) => f.observation.verification).sort((a, b) => order.indexOf(a as never) - order.indexOf(b as never))[0];
    const tiles = s.figures.flatMap((f) => {
      const st = getState(f.observation.geo.id);
      const region = st && getRegion(st.region);
      return st && region ? [{ slug: st.slug, name: displayName(st), region: region.name, value: f.observation.value }] : [];
    });
    return [
      {
        id,
        tab,
        label: s.indicator.label,
        population: populationPhrase(first),
        source: first.source.short,
        period: first.observation.referencePeriod,
        statusLabel: VERIFICATION_LABEL[v],
        statusNote: VERIFICATION_TEXT[v],
        statusTone: v === "verified" || v === "cross-checked" ? "good" : "warn",
        tiles,
      } satisfies PreviewLayer,
    ];
  });
}
