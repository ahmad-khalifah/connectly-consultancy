import { KIND_LABELS, type ItemKind, type ReportItem } from "@/lib/report-types";

const KIND_STYLE: Record<ItemKind, string> = {
  fact: "bg-good-soft text-good",
  assumption: "bg-accent-soft text-accent-ink",
  recommendation: "bg-pine-soft text-pine",
  gap: "bg-mist text-muted",
  ai: "bg-brand-soft text-brand",
};

export function KindBadge({ kind }: { kind: ItemKind }) {
  return <span className={`inline-block shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${KIND_STYLE[kind]}`}>{KIND_LABELS[kind]}</span>;
}

export function KindLegend() {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Statement types">
      {(Object.keys(KIND_LABELS) as ItemKind[]).map((k) => (
        <li key={k}>
          <KindBadge kind={k} />
        </li>
      ))}
    </ul>
  );
}

export function ReportItems({ items }: { items: ReportItem[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className={`rounded-lg border p-4 ${item.kind === "fact" ? "border-line bg-paper" : item.kind === "gap" ? "border-dashed border-line bg-transparent" : "border-line bg-paper"}`}>
          <KindBadge kind={item.kind} />
          <p className="mt-2">{item.text}</p>
          {item.source && (
            <details className="mt-2 text-xs text-muted">
              <summary className="cursor-pointer text-pine hover:underline">Source and definition</summary>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <dt className="font-medium text-ink">Measures</dt>
                <dd>{item.source.measures}</dd>
                <dt className="font-medium text-ink">Out of</dt>
                <dd>{item.source.denominator}</dd>
                <dt className="font-medium text-ink">Period</dt>
                <dd>{item.source.period}</dd>
                <dt className="font-medium text-ink">Coverage</dt>
                <dd>{item.source.coverage}</dd>
                <dt className="font-medium text-ink">Type</dt>
                <dd>{item.source.measurement}</dd>
                <dt className="font-medium text-ink">Status</dt>
                <dd>{item.source.verification}</dd>
                {item.source.method && (
                  <>
                    <dt className="font-medium text-ink">Method</dt>
                    <dd>{item.source.method}</dd>
                  </>
                )}
                <dt className="font-medium text-ink">Source</dt>
                <dd>
                  <a href={item.source.url} target="_blank" rel="noopener noreferrer" className="text-pine underline">
                    {item.source.label}
                  </a>
                </dd>
              </dl>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
