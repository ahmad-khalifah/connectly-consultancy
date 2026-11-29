import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader, Section } from "@/components/ui/primitives";
import { INDICATORS } from "@/data/indicators";
import { MEASUREMENT_LABELS, OBSERVATIONS, VERIFICATION_LABELS } from "@/data/observations";
import { SOURCES } from "@/data/sources";
import derived from "@/data/generated/state-derived.json";

export const metadata: Metadata = {
  title: "Data and methodology",
  description: "Where Connectly’s market data comes from, how each figure is labelled and verified, and which datasets are still missing.",
  alternates: { canonical: "/methodology" },
};

const MEASUREMENT_HELP: Record<string, string> = {
  census: "A full count of everyone in an area on a given date.",
  survey: "An estimate from a sample, with a margin of error.",
  administrative: "A record kept by a government body, such as a list of local government areas.",
  projection: "An official estimate carried forward from a census using assumptions about births, deaths and migration.",
  estimate: "A value estimated by a third party from other data.",
  modelled: "A value calculated by a statistical model, often from satellite or settlement data.",
  derived: "A value Connectly calculated from cited data, with the method stated.",
};

export default function MethodologyPage() {
  const loaded = new Set(OBSERVATIONS.filter((o) => o.geography.level === "state").map((o) => o.indicatorId));
  return (
    <>
      <PageHeader title="Data and methodology" intro="The rules behind every figure on this site, the sources we use, and the data we do not have yet." />
      <Section labelledBy="rules">
        <div className="max-w-3xl">
          <h2 id="rules" className="text-3xl font-semibold">Our rules</h2>
          <ul className="mt-6 space-y-4 text-lg">
            <li className="border-l-2 border-accent pl-5">Every figure shows its source, the date it refers to, the area it covers, what kind of measurement it is and whether we have verified it.</li>
            <li className="border-l-2 border-accent pl-5">Where we do not hold a reliable figure, we show “Data unavailable”. We do not fill gaps with guesses.</li>
            <li className="border-l-2 border-accent pl-5">National figures are shown only as national context. We never present a national or state average as a figure for a smaller area.</li>
            <li className="border-l-2 border-accent pl-5">In our tools, sourced facts, assumptions, recommendations and any AI-written text are labelled separately. AI is never used to produce statistics.</li>
          </ul>
        </div>
      </Section>
      <Section tone="mist" labelledBy="types">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="types" className="text-2xl font-semibold">Measurement types</h2>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {Object.entries(MEASUREMENT_LABELS).map(([k, label]) => (
                <div key={k} className="py-3">
                  <dt className="font-semibold">{label}</dt>
                  <dd className="text-sm text-muted">{MEASUREMENT_HELP[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Verification status</h2>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {Object.values(VERIFICATION_LABELS).map((v) => (
                <div key={v.label} className="py-3">
                  <dt className="font-semibold">{v.label}</dt>
                  <dd className="text-sm text-muted">{v.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>
      <Section labelledBy="sources">
        <h2 id="sources" className="text-3xl font-semibold">Sources in use</h2>
        <ul className="mt-8 space-y-6">
          {Object.values(SOURCES).map((s) => (
            <li key={s.id} className="max-w-3xl rounded-lg border border-line p-6">
              <h3 className="text-lg font-semibold">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">{s.title}</a>
              </h3>
              <p className="mt-1 text-sm text-muted">{s.publisher}. Published {s.published}.{s.licence && ` Licence: ${s.licence}.`} Accessed {s.accessed}.</p>
              <p className="mt-3 text-sm">{s.accessNote}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm text-muted">
          Derived values (land area, population density and shared borders) are computed by <code>scripts/build_geo.py</code> from the boundary file with SHA-256 <code className="break-all">{derived.input.sha256}</code>.
        </p>
      </Section>
      <Section tone="mist" labelledBy="catalogue">
        <h2 id="catalogue" className="text-3xl font-semibold">Indicator catalogue</h2>
        <p className="mt-3 max-w-2xl text-muted">Every indicator the site is designed to show, and whether a sourced state-level dataset is loaded. Possible sources are leads we have not yet reviewed, not citations.</p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink text-muted">
                <th scope="col" className="py-3 pr-4 font-medium">Indicator</th>
                <th scope="col" className="py-3 pr-4 font-medium">State-level data</th>
                <th scope="col" className="py-3 font-medium">Possible sources to load</th>
              </tr>
            </thead>
            <tbody>
              {INDICATORS.map((i) => (
                <tr key={i.id} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold">{i.label}</th>
                  <td className="py-3 pr-4">{loaded.has(i.id) ? <span className="text-good">Loaded</span> : <span className="text-muted">Data unavailable</span>}</td>
                  <td className="py-3 text-muted">{loaded.has(i.id) ? "" : i.candidateSources?.join("; ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-sm text-muted">
          Questions about a figure? <Link href="/contact" className="text-pine hover:underline">Contact us</Link>.
        </p>
      </Section>
    </>
  );
}
