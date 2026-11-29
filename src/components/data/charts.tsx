// Small, dependency-free charts. Each renders as a list with visible values, so the numbers
// are readable without the bars and by screen readers.

export interface BarDatum {
  key: string;
  label: string;
  value: number;
  href?: string;
}

export function BarList({
  data,
  format,
  highlight,
  caption,
  color = "var(--color-indigo)",
}: {
  data: BarDatum[];
  format: (v: number) => string;
  highlight?: string;
  caption?: string;
  color?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <figure>
      <ul className="space-y-2">
        {data.map((d) => {
          const on = highlight === undefined || d.key === highlight;
          const label = d.href ? (
            <a href={d.href} className="hover:text-brand hover:underline">
              {d.label}
            </a>
          ) : (
            d.label
          );
          return (
            <li key={d.key} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[9rem_1fr]">
              <span className={`truncate ${d.key === highlight ? "font-semibold text-ink" : "text-muted"}`}>{label}</span>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-3 rounded-sm"
                  style={{ width: `${Math.max((d.value / max) * 100, 1.5)}%`, background: color, opacity: on ? 1 : 0.28 }}
                />
                <span className={`tabular shrink-0 ${d.key === highlight ? "font-semibold" : "text-muted"}`}>{format(d.value)}</span>
              </span>
            </li>
          );
        })}
      </ul>
      {caption && <figcaption className="mt-4 text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function ShareBars({ data, caption }: { data: { label: string; share: number }[]; caption?: string }) {
  const max = Math.max(...data.map((d) => d.share));
  return (
    <figure>
      <ul className="flex h-44 items-end gap-2 sm:gap-3">
        {data.map((d) => (
          <li key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="tabular text-xs font-semibold sm:text-sm">{(d.share * 100).toFixed(1)}%</span>
            <span aria-hidden className="w-full rounded-t-sm bg-brand" style={{ height: `${(d.share / max) * 100}%` }} />
            <span className="tabular text-xs text-muted">{d.label}</span>
          </li>
        ))}
      </ul>
      {caption && <figcaption className="mt-4 text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}
