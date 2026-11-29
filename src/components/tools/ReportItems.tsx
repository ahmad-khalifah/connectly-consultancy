import { KIND_LABELS, type ItemKind, type ReportItem } from "@/lib/report-types";

const KIND_STYLE: Record<ItemKind, string> = {
  fact: "bg-good-soft text-good",
  assumption: "bg-gold-soft text-gold-ink",
  recommendation: "bg-indigo-soft text-indigo",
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
        <li key={i} className="rounded-md border border-line bg-paper p-4">
          <KindBadge kind={item.kind} />
          <p className="mt-2">{item.text}</p>
          {item.source && (
            <details className="mt-2 text-xs text-muted">
              <summary className="cursor-pointer text-indigo hover:underline">Source and status</summary>
              <p className="mt-1.5">
                <a href={item.source.url} target="_blank" rel="noopener noreferrer" className="text-indigo hover:underline">
                  {item.source.label}
                </a>
                . Date: {item.source.period}. Coverage: {item.source.coverage}. Type: {item.source.measurement}. Status: {item.source.verification}.
              </p>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
