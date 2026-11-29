"use client";

import { useRef, useState } from "react";

import { ChoiceGroup, describedBy, Field } from "@/components/forms/fields";
import { SendToConnectly } from "@/components/forms/SendToConnectly";
import { buttonClass, Notice } from "@/components/ui/primitives";
import { REGIONS, STATES } from "@/data/geography";
import { CUSTOMER_TYPES, OBJECTIVES } from "@/lib/explorer/schema";
import { LEVEL_LABELS, STAGE_TEXT, type ReadinessResult } from "@/lib/readiness/engine";
import { BUDGET, CHANNELS, CUSTOMER_CLARITY, NORTHERN_PRESENCE, PARTNERSHIPS, PRODUCT_STAGES, TIMEFRAMES } from "@/lib/readiness/schema";
import { KIND_LABELS } from "@/lib/report-types";

import { ReportItems } from "./ReportItems";

type Errors = Record<string, string>;

function resultToText(r: ReadinessResult) {
  const lines = [`Expansion Readiness Assessment`, `Company: ${r.company}`, `Stage: ${STAGE_TEXT[r.stage].title}`, ""];
  for (const d of r.dimensions) lines.push(`- ${d.name}: ${LEVEL_LABELS[d.level]} (${d.answer})`);
  lines.push("");
  for (const s of r.sections) {
    lines.push(s.title);
    for (const i of s.items) lines.push(`- [${KIND_LABELS[i.kind]}] ${i.text}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function ReadinessClient() {
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReadinessResult | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const multi = (k: string) => answers[k] ?? [];
  const set = (k: string) => (v: string[]) => setAnswers((a) => ({ ...a, [k]: v }));
  const one = (k: string) => answers[k]?.[0];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      companyName: fd.get("companyName"),
      product: fd.get("product"),
      stage: one("stage"),
      customerTypes: multi("customerTypes"),
      customerClarity: one("customerClarity"),
      currentMarkets: fd.get("currentMarkets"),
      northernPresence: one("northernPresence"),
      objectives: multi("objectives"),
      preferredAreas: multi("preferredAreas"),
      budget: one("budget"),
      channels: multi("channels"),
      partnerships: one("partnerships"),
      outcomes: fd.get("outcomes"),
      timeframe: one("timeframe"),
    };
    setLoading(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/readiness", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json()) as { result?: ReadinessResult; error?: string; fields?: Errors };
      if (!res.ok || !data.result) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "The assessment could not be prepared. Try again.");
        return;
      }
      setResult(data.result);
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch {
      setFormError("The assessment could not be prepared. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const areaOptions = [...REGIONS.map((r) => ({ value: r.slug, label: `All of ${r.name}` })), ...STATES.map((s) => ({ value: s.slug, label: s.isFct ? "FCT" : s.name }))];

  return (
    <div className="grid gap-12">
      <form onSubmit={submit} noValidate className="space-y-10 print:hidden">
        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your product</legend>
          <Field id="companyName" label="Company name" required error={errors.companyName}>
            <input id="companyName" name="companyName" className="field" autoComplete="organization" aria-invalid={!!errors.companyName} aria-describedby={describedBy("companyName", undefined, errors.companyName)} />
          </Field>
          <Field id="product" label="What does your product do?" required error={errors.product}>
            <textarea id="product" name="product" rows={3} className="field" aria-invalid={!!errors.product} aria-describedby={describedBy("product", undefined, errors.product)} />
          </Field>
          <ChoiceGroup name="stage" legend="Product stage" options={PRODUCT_STAGES} value={multi("stage")} onChange={set("stage")} multiple={false} required error={errors.stage} />
        </fieldset>

        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your customers and markets</legend>
          <ChoiceGroup name="customerTypes" legend="Target customers" options={CUSTOMER_TYPES} value={multi("customerTypes")} onChange={set("customerTypes")} required columns={3} error={errors.customerTypes} />
          <ChoiceGroup name="customerClarity" legend="How clearly have you defined your customers in the north?" options={CUSTOMER_CLARITY} value={multi("customerClarity")} onChange={set("customerClarity")} multiple={false} required error={errors.customerClarity} />
          <Field id="currentMarkets" label="Where do you operate today?" hint="Cities or states." error={errors.currentMarkets}>
            <input id="currentMarkets" name="currentMarkets" className="field" aria-describedby={describedBy("currentMarkets", "hint", errors.currentMarkets)} />
          </Field>
          <ChoiceGroup name="northernPresence" legend="Customers in Northern Nigeria today" options={NORTHERN_PRESENCE} value={multi("northernPresence")} onChange={set("northernPresence")} multiple={false} required columns={3} error={errors.northernPresence} />
        </fieldset>

        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your plans and resources</legend>
          <ChoiceGroup name="objectives" legend="Expansion objectives" options={OBJECTIVES} value={multi("objectives")} onChange={set("objectives")} required columns={3} error={errors.objectives} />
          <ChoiceGroup name="preferredAreas" legend="Preferred states or regions" hint="Leave blank to consider all of Northern Nigeria." options={areaOptions} value={multi("preferredAreas")} onChange={set("preferredAreas")} columns={3} />
          <ChoiceGroup name="budget" legend="Available budget" hint="What your budget would cover." options={BUDGET} value={multi("budget")} onChange={set("budget")} multiple={false} required error={errors.budget} />
          <ChoiceGroup name="channels" legend="Distribution channels you have" options={CHANNELS} value={multi("channels")} onChange={set("channels")} required columns={3} error={errors.channels} />
          <ChoiceGroup name="partnerships" legend="Existing partnerships" options={PARTNERSHIPS} value={multi("partnerships")} onChange={set("partnerships")} multiple={false} required error={errors.partnerships} />
          <Field id="outcomes" label="What outcome would make this expansion a success?" required error={errors.outcomes}>
            <textarea id="outcomes" name="outcomes" rows={3} className="field" aria-invalid={!!errors.outcomes} aria-describedby={describedBy("outcomes", undefined, errors.outcomes)} />
          </Field>
          <ChoiceGroup name="timeframe" legend="By when?" options={TIMEFRAMES} value={multi("timeframe")} onChange={set("timeframe")} multiple={false} required columns={3} error={errors.timeframe} />
        </fieldset>

        {formError && (
          <p role="alert" className="font-medium text-bad">
            {formError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={loading} className={buttonClass("primary")}>
            {loading ? "Preparing…" : result ? "Update assessment" : "See my assessment"}
          </button>
          <p className="text-sm text-muted">Your answers are not stored unless you send the result to us.</p>
        </div>
      </form>

      {result && (
        <div ref={resultRef} tabIndex={-1} aria-live="polite" className="outline-none">
          <ResultView result={result} />
        </div>
      )}
    </div>
  );
}

function LevelMeter({ level }: { level: 0 | 1 | 2 | 3 }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span key={n} className={`h-2 w-7 rounded-sm ${n <= level ? "bg-indigo" : "bg-line"}`} />
      ))}
    </span>
  );
}

function ResultView({ result }: { result: ReadinessResult }) {
  const stage = STAGE_TEXT[result.stage];
  return (
    <article aria-labelledby="result-title" className="rounded-lg border-2 border-ink/10 bg-mist p-5 sm:p-8 print:border-0 print:bg-white print:p-0">
      <p className="text-sm text-muted">Preliminary expansion readiness assessment for {result.company}</p>
      <h2 id="result-title" className="mt-1 text-3xl font-semibold">
        {stage.title}
      </h2>
      <p className="mt-3 max-w-2xl text-lg">{stage.summary}</p>
      <div className="mt-5 max-w-2xl">
        <Notice>This is a rubric-based guide, not a validated or scientific score. The method and its assumptions are explained at the end.</Notice>
      </div>

      <section aria-labelledby="profile-h" className="mt-8">
        <h3 id="profile-h" className="text-xl font-semibold">
          Readiness profile
        </h3>
        <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-paper">
          {result.dimensions.map((d) => (
            <li key={d.id} className="grid gap-2 p-4 sm:grid-cols-[12rem_9rem_1fr] sm:items-center">
              <span className="font-semibold">{d.name}</span>
              <span className="flex items-center gap-3">
                <LevelMeter level={d.level} />
                <span className="text-sm">{LEVEL_LABELS[d.level]}</span>
              </span>
              <span className="text-sm text-muted">
                {d.answer}. {d.why}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 space-y-10">
        {result.sections.slice(1).map((s) => (
          <section key={s.id} aria-labelledby={`r-${s.id}`}>
            <h3 id={`r-${s.id}`} className="text-xl font-semibold">
              {s.title}
            </h3>
            <div className="mt-4">
              <ReportItems items={s.items} />
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 border-t border-line pt-6" aria-labelledby="r-method">
        <h3 id="r-method" className="text-lg font-semibold">
          Methodology and assumptions
        </h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          {result.methodology.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <button type="button" onClick={() => window.print()} className={buttonClass("secondary")}>
          Print or save as PDF
        </button>
      </div>
      <div className="mt-8">
        <SendToConnectly tool="readiness-assessment" type="expansion" company={result.company} summary={resultToText(result)} defaultMessage="We’d like to discuss our expansion plans and this assessment." />
      </div>
    </article>
  );
}
