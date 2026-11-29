"use client";

import { useRef, useState } from "react";

import { ChoiceGroup, describedBy, Field } from "@/components/forms/fields";
import { SendToConnectly } from "@/components/forms/SendToConnectly";
import { buttonClass, Notice } from "@/components/ui/primitives";
import { REGIONS, STATES } from "@/data/geography";
import type { ExplorerReport } from "@/lib/explorer/engine";
import { AGE_GROUPS, CUSTOMER_TYPES, INDUSTRY_OPTIONS, OBJECTIVES } from "@/lib/explorer/schema";
import { KIND_LABELS } from "@/lib/report-types";

import { KindLegend, ReportItems } from "./ReportItems";

type Errors = Record<string, string>;

export function reportToText(r: ExplorerReport): string {
  const lines = [`Market Opportunity Explorer report`, `Company: ${r.company}`, `Product: ${r.product} (${r.industry})`, `Generated: ${r.generatedAt}`, ""];
  for (const s of r.sections) {
    lines.push(`${s.id}. ${s.title}`);
    for (const i of s.items) lines.push(`- [${KIND_LABELS[i.kind]}] ${i.text}${i.source ? ` (Source: ${i.source.label}, ${i.source.period})` : ""}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function ExplorerClient({ initialArea }: { initialArea?: string }) {
  const [customerTypes, setCustomerTypes] = useState<string[]>([]);
  const [ageGroups, setAgeGroups] = useState<string[]>([]);
  const [objectives, setObjectives] = useState<string[]>([]);
  const [areas, setAreas] = useState<string[]>(initialArea ? [initialArea] : []);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ExplorerReport | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      companyName: fd.get("companyName"),
      website: fd.get("website"),
      industry: fd.get("industry"),
      productName: fd.get("productName"),
      productDescription: fd.get("productDescription"),
      customerTypes,
      ageGroups,
      currentLocations: fd.get("currentLocations"),
      objectives,
      preferredAreas: areas,
    };
    setLoading(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/explorer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json()) as { report?: ExplorerReport; error?: string; fields?: Errors };
      if (!res.ok || !data.report) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "The report could not be generated. Try again.");
        return;
      }
      setReport(data.report);
      requestAnimationFrame(() => reportRef.current?.focus());
    } catch {
      setFormError("The report could not be generated. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const areaOptions = [...REGIONS.map((r) => ({ value: r.slug, label: `All of ${r.name}` })), ...STATES.map((s) => ({ value: s.slug, label: s.isFct ? "FCT" : s.name }))];

  return (
    <div className="grid gap-12">
      <form onSubmit={submit} noValidate className={`space-y-10 ${report ? "print:hidden" : ""}`} aria-describedby={formError ? "explorer-error" : undefined}>
        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your company and product</legend>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="companyName" label="Company name" required error={errors.companyName}>
              <input id="companyName" name="companyName" className="field" autoComplete="organization" aria-invalid={!!errors.companyName} aria-describedby={describedBy("companyName", undefined, errors.companyName)} />
            </Field>
            <Field id="website" label="Website" error={errors.website}>
              <input id="website" name="website" className="field" inputMode="url" placeholder="example.com" aria-invalid={!!errors.website} aria-describedby={describedBy("website", undefined, errors.website)} />
            </Field>
            <Field id="industry" label="Industry" required error={errors.industry}>
              <select id="industry" name="industry" className="field" defaultValue="" aria-invalid={!!errors.industry} aria-describedby={describedBy("industry", undefined, errors.industry)}>
                <option value="" disabled>
                  Choose an industry
                </option>
                {INDUSTRY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="productName" label="Product or service name" required error={errors.productName}>
              <input id="productName" name="productName" className="field" aria-invalid={!!errors.productName} aria-describedby={describedBy("productName", undefined, errors.productName)} />
            </Field>
          </div>
          <Field id="productDescription" label="Product description" hint="What it does, who uses it, how they pay and how they access it (app, USSD, agents, in person)." required error={errors.productDescription}>
            <textarea id="productDescription" name="productDescription" rows={5} className="field" aria-invalid={!!errors.productDescription} aria-describedby={describedBy("productDescription", "hint", errors.productDescription)} />
          </Field>
        </fieldset>

        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your customers</legend>
          <ChoiceGroup name="customerTypes" legend="Target customer type" options={CUSTOMER_TYPES} value={customerTypes} onChange={setCustomerTypes} error={errors.customerTypes} required columns={3} />
          <ChoiceGroup name="ageGroups" legend="Target age group" hint="For consumer products." options={AGE_GROUPS} value={ageGroups} onChange={setAgeGroups} error={errors.ageGroups} columns={3} />
        </fieldset>

        <fieldset className="space-y-6">
          <legend className="font-display text-2xl font-semibold">Your expansion</legend>
          <Field id="currentLocations" label="Where do you operate today?" hint="Cities or states, for example “Lagos and Abuja”." error={errors.currentLocations}>
            <input id="currentLocations" name="currentLocations" className="field" aria-describedby={describedBy("currentLocations", "hint", errors.currentLocations)} />
          </Field>
          <ChoiceGroup name="objectives" legend="Expansion objectives" options={OBJECTIVES} value={objectives} onChange={setObjectives} error={errors.objectives} required columns={3} />
          <ChoiceGroup name="preferredAreas" legend="Preferred states or regions" hint="Leave blank to consider all of Northern Nigeria." options={areaOptions} value={areas} onChange={setAreas} error={errors.preferredAreas} columns={3} />
        </fieldset>

        {formError && (
          <p id="explorer-error" role="alert" className="font-medium text-bad">
            {formError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={loading} className={buttonClass("primary")}>
            {loading ? "Preparing your report…" : report ? "Update report" : "Generate my report"}
          </button>
          <p className="text-sm text-muted">Your answers are not stored unless you choose to send the report to us.</p>
        </div>
      </form>

      {report && (
        <div ref={reportRef} tabIndex={-1} aria-live="polite" className="scroll-mt-20 outline-none">
          <ExplorerReportView report={report} />
        </div>
      )}
    </div>
  );
}

function ExplorerReportView({ report }: { report: ExplorerReport }) {
  return (
    <article aria-labelledby="report-title" className="rounded-lg border-2 border-ink/10 bg-mist p-5 sm:p-8 print:border-0 print:bg-white print:p-0">
      <header className="border-b border-line pb-6">
        <p className="text-sm text-muted">Preliminary market opportunity assessment</p>
        <h2 id="report-title" className="mt-1 text-3xl font-semibold">
          {report.product}, {report.company}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {report.industry}. Generated {new Date(report.generatedAt).toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}.
        </p>
        <div className="mt-5">
          <Notice>This is a preliminary, automated assessment to start a conversation. It is not a market study, and its state ranking is not a validated score. Every statement is labelled with what kind of claim it is:</Notice>
          <div className="mt-3">
            <KindLegend />
          </div>
        </div>
        {report.signals.length > 0 && (
          <p className="mt-5 text-sm">
            <span className="font-semibold">What we read from your description:</span> the product {report.signals.join("; ")}.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button type="button" onClick={() => window.print()} className={buttonClass("secondary")}>
            Print or save as PDF
          </button>
        </div>
      </header>

      <nav aria-label="Report sections" className="mt-6 print:hidden">
        <ol className="flex flex-wrap gap-2 text-sm">
          {report.sections.map((s) => (
            <li key={s.id}>
              <a href={`#section-${s.id}`} className="inline-block rounded border border-line bg-paper px-2.5 py-1 hover:border-indigo">
                {s.id}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-8 space-y-10">
        {report.sections.map((s) => (
          <section key={s.id} id={`section-${s.id}`} aria-labelledby={`h-${s.id}`} className="scroll-mt-20 break-inside-avoid-page">
            <h3 id={`h-${s.id}`} className="text-xl font-semibold">
              <span className="tabular text-brand">{s.id}.</span> {s.title}
            </h3>
            {s.intro && <p className="mt-1 text-sm text-muted">{s.intro}</p>}
            <div className="mt-4">
              <ReportItems items={s.items} />
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 border-t border-line pt-6" aria-labelledby="method-h">
        <h3 id="method-h" className="text-lg font-semibold">
          How this report was produced
        </h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">
          {report.methodology.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <SendToConnectly
          tool="opportunity-explorer"
          type="market-assessment"
          company={report.company}
          summary={reportToText(report)}
          defaultMessage={`We’d like to discuss a market assessment for ${report.product}.`}
        />
      </div>
    </article>
  );
}
