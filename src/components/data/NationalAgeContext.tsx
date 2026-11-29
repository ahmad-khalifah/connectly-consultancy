import { ShareBars } from "@/components/data/charts";
import { SOURCES } from "@/data/sources";
import { nationalAgeBands } from "@/lib/indicators";

/** National age structure. Always labelled national: it is not a state figure. */
export function NationalAgeContext() {
  const src = SOURCES["nbs-dsb-2022"];
  return (
    <div className="rounded-lg border border-line bg-paper p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">Age structure, Nigeria (national)</h3>
        <span className="rounded bg-warn-soft px-2 py-0.5 text-xs text-warn">National figure, not state-specific</span>
      </div>
      <p className="mt-2 text-sm text-muted">Share of the projected 2022 national population in each age group. We do not yet hold an age breakdown by state.</p>
      <div className="mt-6">
        <ShareBars
          data={nationalAgeBands().map((b) => ({ label: b.label, share: b.share }))}
          caption={`Source: ${src.publisher}, ${src.title}. Official projection for 2022 from the 2006 census base; coverage Nigeria only.`}
        />
      </div>
    </div>
  );
}
