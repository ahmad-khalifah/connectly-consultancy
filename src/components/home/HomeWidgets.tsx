"use client";

import { useEffect, useState } from "react";

import { describedBy, Field } from "@/components/forms/fields";
import { useFormToken } from "@/hooks/useFormToken";

/* ---------------------------------------------------------------- Intelligence card */

export interface IntelRow {
  label: string;
  value: string | null;
  source: string;
  status: string;
  /** "good" for cross-checked or verified, "warn" for awaiting checks, "gap" for missing data. */
  tone: "good" | "warn" | "gap";
}

export interface IntelPlace {
  slug: string;
  name: string;
  region: string;
  rows: IntelRow[];
}

const TONE = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  gap: "bg-accent-soft text-accent-ink",
};

export function IntelligenceCard({ places }: { places: IntelPlace[] }) {
  const [slug, setSlug] = useState(places[0]?.slug);
  const place = places.find((p) => p.slug === slug) ?? places[0];
  if (!place) return null;
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-paper">
      <div className="flex items-center justify-between gap-3 bg-brand px-4 py-3 text-cream sm:px-5">
        <p className="font-display font-bold">Connectly Intelligence</p>
        <p className="mono text-[0.65rem] text-cream/75">State view · preview</p>
      </div>
      <div role="group" aria-label="Choose a state" className="flex gap-1.5 overflow-x-auto border-b border-line px-4 py-3 sm:px-5">
        {places.map((p) => (
          <button
            key={p.slug}
            type="button"
            aria-pressed={p.slug === place.slug}
            onClick={() => setSlug(p.slug)}
            className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-medium ${p.slug === place.slug ? "bg-brand text-cream" : "bg-mist text-ink hover:bg-brand-soft"}`}
          >
            {p.name}
          </button>
        ))}
      </div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          What Connectly knows about {place.name}, with sources and confidence
        </caption>
        <thead>
          <tr className="mono text-[0.62rem] text-muted">
            <th scope="col" className="px-4 py-2 font-medium sm:px-5">
              Indicator
            </th>
            <th scope="col" className="px-2 py-2 text-right font-medium">
              Value
            </th>
            <th scope="col" className="hidden px-4 py-2 font-medium sm:table-cell sm:px-5">
              Confidence
            </th>
          </tr>
        </thead>
        <tbody>
          {place.rows.map((r) => (
            <tr key={r.label} className="border-t border-line align-top">
              <td className="px-4 py-3 sm:px-5">
                <span className="block font-medium">{r.label}</span>
                <span className="block text-xs text-muted">{r.source}</span>
                <span className={`mono mt-1.5 inline-block rounded px-1.5 py-0.5 text-[0.6rem] sm:hidden ${TONE[r.tone]}`}>{r.status}</span>
              </td>
              <td className="px-2 py-3 text-right font-display text-lg font-bold tabular">{r.value ?? <span className="text-sm font-medium text-muted">Not shown</span>}</td>
              <td className="hidden px-4 py-3 sm:table-cell sm:px-5">
                <span className={`mono inline-block rounded px-1.5 py-0.5 text-[0.62rem] ${TONE[r.tone]}`}>{r.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-line bg-mist px-4 py-3 text-xs text-muted sm:px-5">
        State figures are survey estimates for women age 15–49 or for births and children, as labelled in each source. Gaps are shown, never filled with estimates.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Retention illustration */

/** An illustration of the idea, with no data: sign-ups that fade versus users who stay. */
export function RetentionIllustration() {
  return (
    <figure className="rounded-xl border border-line bg-paper p-4 sm:p-6">
      <svg viewBox="0 0 400 220" className="h-auto w-full" role="img" aria-labelledby="ret-title ret-desc">
        <title id="ret-title">Illustration: sign-ups that drop off compared with users who stay</title>
        <desc id="ret-desc">
          A schematic, not measured data. One line falls steeply after sign-up; the other falls a little, then levels off.
        </desc>
        <line x1="40" y1="190" x2="390" y2="190" stroke="rgba(14,59,46,0.3)" />
        <line x1="40" y1="20" x2="40" y2="190" stroke="rgba(14,59,46,0.3)" />
        <path d="M40 30 C 90 140, 130 175, 390 182" fill="none" stroke="#9aa6a1" strokeWidth="3" strokeDasharray="7 6" />
        <path d="M40 30 C 90 70, 140 88, 390 92" fill="none" stroke="#0e3b2e" strokeWidth="4" />
        <circle cx="390" cy="92" r="6" fill="#e8742c" />
        <text x="385" y="78" fontSize="13" fill="#0e3b2e" fontWeight="600" textAnchor="end">
          Users who stay
        </text>
        <text x="385" y="168" fontSize="13" fill="#4d5f58" textAnchor="end">
          Sign-ups who leave
        </text>
        <text x="215" y="212" fontSize="11" fill="#4d5f58" textAnchor="middle">
          Time after sign-up
        </text>
        <text x="16" y="105" fontSize="11" fill="#4d5f58" textAnchor="middle" transform="rotate(-90 16 105)">
          Still using
        </text>
      </svg>
      <figcaption className="mono mt-2 text-[0.62rem] text-accent-ink">Illustration · not measured data</figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- Data flywheel */

const LOOP = [
  { title: "Client campaign", detail: "A company hires Connectly to enter a state and win active users." },
  { title: "Verified ground data", detail: "Each sign-up, first use and follow-up is recorded with location, date and consent, and checked." },
  { title: "Smarter Connectly Intelligence", detail: "That data fills gaps no public source covers, town by town, sector by sector." },
  { title: "Faster, lower-cost expansion", detail: "The next client starts from more evidence, so the next campaign is better aimed. Then the loop repeats." },
];

export function Flywheel() {
  const [i, setI] = useState(0);
  const R = 120;
  const pos = LOOP.map((_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 2;
    return [160 + R * Math.cos(a), 160 + R * Math.sin(a)] as const;
  });
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="relative mx-auto w-full max-w-[360px]">
        <svg viewBox="0 0 320 320" className="h-auto w-full" aria-hidden>
          <circle cx="160" cy="160" r={R} fill="none" stroke="rgba(14,59,46,0.25)" strokeWidth="2" />
          <circle
            cx="160"
            cy="160"
            r={R}
            fill="none"
            stroke="#e8742c"
            strokeWidth="4"
            strokeDasharray={`${(2 * Math.PI * R) / 4} ${2 * Math.PI * R}`}
            transform={`rotate(${-90 + i * 90} 160 160)`}
            style={{ transition: "transform 400ms ease" }}
          />
        </svg>
        {LOOP.map((s, k) => (
          <button
            key={s.title}
            type="button"
            aria-pressed={i === k}
            onClick={() => setI(k)}
            style={{ left: `${(pos[k][0] / 320) * 100}%`, top: `${(pos[k][1] / 320) * 100}%` }}
            className={`absolute grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-lg font-bold transition-colors sm:h-16 sm:w-16 ${
              i === k ? "border-brand bg-brand text-cream" : "border-brand/30 bg-paper text-ink hover:border-brand"
            }`}
          >
            <span className="sr-only">Step {k + 1}: </span>
            {String(k + 1).padStart(2, "0")}
            <span className="sr-only">, {s.title}</span>
          </button>
        ))}
        <p className="mono absolute left-1/2 top-1/2 w-28 -translate-x-1/2 -translate-y-1/2 text-center text-[0.62rem] text-muted">Each campaign feeds the next</p>
      </div>
      <div aria-live="polite">
        <p className="mono text-xs text-accent-ink">Step {String(i + 1).padStart(2, "0")} of 04</p>
        <h3 className="mt-2 text-2xl font-bold sm:text-3xl">{LOOP[i].title}</h3>
        <p className="mt-3 max-w-md text-lg text-muted">{LOOP[i].detail}</p>
        <ol className="mt-6 space-y-1.5 text-sm">
          {LOOP.map((s, k) => (
            <li key={s.title} className={k === i ? "font-semibold text-ink" : "text-muted"}>
              {String(k + 1).padStart(2, "0")} {s.title}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Request form */

export function RequestForm() {
  const { token, refresh } = useFormToken();
  const [goal, setGoal] = useState<"market-assessment" | "early-access">("market-assessment");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  // Links to #early-access on this page preselect the early access goal.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#early-access") setGoal("early-access");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const cities = get("cities");
    const message = [
      goal === "market-assessment" ? "Request: market opportunity assessment." : "Request: early access to field data tools and the client dashboard.",
      `Target northern cities: ${cities || "not given"}.`,
    ].join("\n");
    setState("sending");
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: goal, name: get("name"), email: get("email"), company: get("company"), message, consent: fd.get("consent") === "on", fax: get("fax"), formToken: token }),
      });
      const data = (await res.json()) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Your request could not be sent. Try again.");
        setState("idle");
        void refresh();
        return;
      }
      setState("sent");
    } catch {
      setFormError("Your request could not be sent. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="rounded-xl bg-brand p-6 text-cream sm:p-8">
        <p className="mono text-xs text-accent-light">Request received</p>
        <h3 className="mt-2 text-2xl font-bold">{goal === "market-assessment" ? "We’ll be in touch about your assessment." : "You’re on the early access list."}</h3>
        <p className="mt-3 text-cream/80">A confirmation is on its way to your inbox. We reply to every request by email.</p>
      </div>
    );

  const input = (id: string, label: string, opts: { type?: string; autoComplete?: string; hint?: string; required?: boolean } = {}) => (
    <div className="[&_label]:text-cream [&_p]:text-cream/75 [&_p[role=alert]]:text-accent-light [&_label_span]:text-cream/75">
      <Field id={`rq-${id}`} label={label} hint={opts.hint} required={opts.required ?? true} error={errors[id]}>
        <input
          id={`rq-${id}`}
          name={id}
          type={opts.type ?? "text"}
          autoComplete={opts.autoComplete}
          className="field"
          aria-invalid={!!errors[id]}
          aria-describedby={describedBy(`rq-${id}`, opts.hint, errors[id])}
        />
      </Field>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-xl bg-brand p-5 text-cream sm:p-8">
      <fieldset>
        <legend className="font-medium">Goal</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["market-assessment", "Market assessment", "Live now"],
              ["early-access", "Dashboard early access", "In development"],
            ] as const
          ).map(([v, label, note]) => (
            <label key={v} className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 ${goal === v ? "border-accent-light bg-brand-deep" : "border-cream/25"}`}>
              <input type="radio" name="goal" value={v} checked={goal === v} onChange={() => setGoal(v)} className="mt-1 accent-[var(--color-accent)]" />
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="mono text-[0.62rem] text-cream/75">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        {input("company", "Company name", { autoComplete: "organization" })}
        {input("name", "Your name", { autoComplete: "name" })}
      </div>
      {input("cities", "Target northern cities", { hint: "For example: Kano, Kaduna, Jos.", required: false })}
      {input("email", "Work email", { type: "email", autoComplete: "email" })}
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty <input name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" className="mt-1 accent-[var(--color-accent)]" aria-describedby={errors.consent ? "rq-consent-error" : undefined} />
          <span>
            Connectly may store these details and email me about this request, as described in the{" "}
            <a href="/privacy" className="text-accent-light underline">
              privacy notice
            </a>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="rq-consent-error" role="alert" className="mt-1.5 text-sm font-medium text-accent-light">
            {errors.consent}
          </p>
        )}
      </div>
      {formError && (
        <p role="alert" className="font-medium text-accent-light">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full rounded-md bg-accent px-5 py-3.5 font-semibold text-brand-deep transition-colors hover:bg-accent-light disabled:opacity-60 sm:w-auto"
      >
        {state === "sending" ? "Sending…" : goal === "market-assessment" ? "Request market assessment" : "Join early access"}
      </button>
    </form>
  );
}
