import type { Verification } from "@/data/evidence/observations";
import { displayName, getRegion, getState, REGIONS, type RegionSlug } from "@/data/geography";
import { formatValue, VERIFICATION_LABEL, VERIFICATION_TEXT, type Figure, type Series } from "@/lib/evidence";

const STATUS_TONE: Record<Verification, string> = {
  verified: "bg-good-soft text-good",
  "cross-checked": "bg-pine-soft text-pine",
  transcribed: "bg-warn-soft text-warn",
  secondary: "bg-warn-soft text-warn",
  superseded: "bg-bad-soft text-bad",
};

/** Only checked figures carry a badge; the source line travels with every figure regardless. */
const checked = (s: Verification) => s === "verified" || s === "cross-checked";

export function StatusPill({ status }: { status: Verification }) {
  if (!checked(status)) return null;
  return (
    <span title={VERIFICATION_TEXT[status]} className={`inline-block rounded px-1.5 py-0.5 text-[0.7rem] font-medium ${STATUS_TONE[status]}`}>
      {VERIFICATION_LABEL[status]}
    </span>
  );
}

/** Full provenance for one figure. */
export function Provenance({ f, summary = "Source and definition" }: { f: Figure; summary?: string }) {
  const o = f.observation;
  return (
    <details className="text-xs text-muted">
      <summary className="cursor-pointer select-none text-pine hover:underline">{summary}</summary>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="font-medium text-ink">Measures</dt>
        <dd>{f.indicator.measures}</dd>
        <dt className="font-medium text-ink">Out of</dt>
        <dd>{f.indicator.denominator}</dd>
        <dt className="font-medium text-ink">Type</dt>
        <dd>{f.indicator.measureType}</dd>
        <dt className="font-medium text-ink">Period</dt>
        <dd>{o.referencePeriod}</dd>
        <dt className="font-medium text-ink">Coverage</dt>
        <dd>{o.coverage}</dd>
        <dt className="font-medium text-ink">Source</dt>
        <dd>
          <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="text-pine underline">
            {f.source.title}
          </a>
          , {f.source.publisher}. Published {f.source.published}.{o.locator ? ` ${o.locator}.` : ""}
        </dd>
        {checked(o.verification) && (
          <>
            <dt className="font-medium text-ink">Status</dt>
            <dd>{VERIFICATION_TEXT[o.verification]}</dd>
          </>
        )}
      </dl>
      {o.note && <p className="mt-2">{o.note}</p>}
    </details>
  );
}

export function populationPhrase(f: Figure) {
  const d = f.indicator.denominator;
  if (f.indicator.unit !== "percent") return f.indicator.caution ?? d;
  return `of ${d.replace(/\.$/, "").replace(/^Total population$/i, "the total population").replace(/^([A-Z])/, (m) => m.toLowerCase())}`;
}

/** A single figure, with its population, source, status and provenance. */
export function StatCard({ f, tone = "paper" }: { f: Figure; tone?: "paper" | "mist" }) {
  return (
    <div className={`flex h-full flex-col rounded-lg border border-line p-5 ${tone === "mist" ? "bg-mist" : "bg-paper"}`}>
      <p className="font-display text-[2rem] font-semibold leading-none tracking-tight text-ink tabular">{formatValue(f)}</p>
      <p className="mt-3 font-medium leading-snug text-ink">{f.indicator.short}</p>
      <p className="mt-1 text-sm text-muted">{populationPhrase(f)}</p>
      {f.indicator.caution && f.indicator.unit === "percent" && <p className="mt-2 text-xs text-warn">{f.indicator.caution}</p>}
      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>
            {f.source.short}, {f.observation.referencePeriod}
          </span>
          <StatusPill status={f.observation.verification} />
        </div>
        <div className="mt-2">
          <Provenance f={f} />
        </div>
      </div>
    </div>
  );
}

/** Horizontal bars for a set of places. Sorted only when the series is comparable. */
export function PlaceBars({ series, highlight, color = "var(--color-brand)", groupByRegion = false }: { series: Series; highlight?: string[]; color?: string; groupByRegion?: boolean }) {
  const label = (f: Figure) => {
    const g = f.observation.geo;
    return g.level === "zone" ? getRegion(g.id)?.name ?? g.id : displayName(getState(g.id)!).replace("Federal Capital Territory", "FCT");
  };
  const groups: { title?: string; figures: Figure[] }[] = groupByRegion
    ? REGIONS.map((r) => ({ title: r.name, figures: series.figures.filter((f) => getState(f.observation.geo.id)?.region === r.slug) })).filter((g) => g.figures.length)
    : [{ figures: series.figures }];
  const sort = (fs: Figure[]) => (series.comparable ? [...fs].sort((a, b) => b.observation.value - a.observation.value) : fs);
  const max = series.indicator.unit === "percent" ? 100 : Math.max(...series.figures.map((f) => f.observation.value));
  const first = series.figures[0];
  return (
    <figure>
      <div className={groupByRegion ? "grid gap-8 md:grid-cols-3" : ""}>
        {groups.map((g) => (
          <div key={g.title ?? "all"}>
            {g.title && <p className="mb-3 text-sm font-semibold text-ink">{g.title}</p>}
            <ul className="space-y-2">
              {sort(g.figures).map((f) => {
                const on = !highlight?.length || highlight.includes(f.observation.geo.id);
                return (
                  <li key={f.observation.geo.id} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-sm">
                    <span className={`truncate ${highlight?.includes(f.observation.geo.id) ? "font-semibold text-ink" : "text-muted"}`}>{label(f)}</span>
                    <span className="flex items-center gap-2">
                      <span aria-hidden className="h-2.5 rounded-sm" style={{ width: `${Math.max((f.observation.value / max) * 100, 1)}%`, background: color, opacity: on ? 1 : 0.3 }} />
                      <span className="tabular shrink-0 font-medium">{formatValue(f)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 space-y-1 text-xs text-muted">
        <p>
          {series.indicator.label}, {populationPhrase(first)}. {first.source.short}, {first.observation.referencePeriod}. <StatusPill status={first.observation.verification} />
        </p>
        {series.missing.length > 0 && (
          <p>
            Not available for {series.missing.map((id) => getRegion(id as RegionSlug)?.name ?? displayName(getState(id)!)).join(", ")}: the source does not publish a figure we could read reliably, so {series.missing.length === 1 ? "it is" : "they are"} left out rather than estimated. Places are shown in a fixed order, not ranked.
          </p>
        )}
        {series.comparable && series.figures.length > 1 && <p>All places come from the same survey and definition, so they are sorted from highest to lowest. State estimates from a survey carry wider margins of error than national ones.</p>}
      </figcaption>
      <div className="mt-2">
        <Provenance f={first} />
      </div>
    </figure>
  );
}

/** Plain-language list of what a sector needs that we do not yet hold. No numbers, no placeholders. */
export function CoverageNote({ wanted }: { wanted: string[] }) {
  if (!wanted.length) return null;
  return (
    <div className="rounded-lg border border-dashed border-line p-5 text-sm">
      <p className="font-semibold text-ink">Not shown yet</p>
      <p className="mt-1 text-muted">These matter for this sector, but we do not yet hold reliable published figures, so they are left out rather than estimated:</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
        {wanted.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
    </div>
  );
}
