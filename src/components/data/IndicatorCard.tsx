import { MEASUREMENT_LABELS, VERIFICATION_LABELS } from "@/data/observations";
import { formatValue, type IndicatorResult } from "@/lib/indicators";

const STATUS_TONE = {
  verified: "bg-good-soft text-good",
  computed: "bg-indigo-soft text-indigo",
  secondary: "bg-warn-soft text-warn",
  "pending-review": "bg-warn-soft text-warn",
} as const;

/** One indicator with its full provenance, or an explicit "Data unavailable". */
export function IndicatorCard({ result, compact = false }: { result: IndicatorResult; compact?: boolean }) {
  const { indicator } = result;
  if (result.status === "unavailable") {
    return (
      <div className="flex h-full flex-col rounded-md border border-dashed border-line bg-paper p-4">
        <p className="text-sm font-medium text-muted">{indicator.label}</p>
        <p className="mt-2 font-display text-lg font-semibold text-muted">Data unavailable</p>
        {!compact && indicator.candidateSources && (
          <p className="mt-2 text-xs text-muted">
            Not yet loaded. Possible sources: {indicator.candidateSources.join("; ")}.
          </p>
        )}
      </div>
    );
  }
  const { observation: o, source } = result;
  const status = VERIFICATION_LABELS[o.verification];
  return (
    <div className="flex h-full flex-col rounded-md border border-line bg-paper p-4">
      <p className="text-sm font-medium text-muted">{indicator.label}</p>
      <p className="tabular mt-2 font-display text-2xl font-semibold text-ink">{formatValue(indicator.unit, o.value)}</p>
      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded bg-mist px-1.5 py-0.5 text-ink">{MEASUREMENT_LABELS[o.measurement]}</span>
        <span className={`rounded px-1.5 py-0.5 ${STATUS_TONE[o.verification]}`}>{status.label}</span>
      </div>
      <details className="group mt-3 text-xs text-muted">
        <summary className="cursor-pointer select-none text-indigo hover:underline">Source and method</summary>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="font-medium text-ink">Source</dt>
          <dd>
            <a href={source.url} className="text-indigo underline-offset-2 hover:underline" rel="noopener noreferrer" target="_blank">
              {source.publisher}
            </a>
            , {source.title}
          </dd>
          <dt className="font-medium text-ink">Date</dt>
          <dd>{o.period}</dd>
          <dt className="font-medium text-ink">Coverage</dt>
          <dd>{o.coverage}</dd>
          <dt className="font-medium text-ink">Type</dt>
          <dd>{MEASUREMENT_LABELS[o.measurement]}</dd>
          <dt className="font-medium text-ink">Status</dt>
          <dd>{status.detail}</dd>
        </dl>
        {o.note && <p className="mt-2">{o.note}</p>}
      </details>
    </div>
  );
}
