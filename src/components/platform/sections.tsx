import Link from "next/link";

import { Section, SectionHeading } from "@/components/ui/primitives";
import { INDUSTRIES } from "@/content/industries";
import { LAYERS, PLATFORM, type LayerStatus } from "@/content/platform";

import { EarlyAccessForm } from "./EarlyAccessForm";

export function StatusTag({ status, light = false }: { status: LayerStatus; light?: boolean }) {
  const live = status === "live";
  const tone = light
    ? live
      ? "bg-cream/15 text-cream"
      : "bg-accent-light/20 text-accent-light"
    : live
      ? "bg-good-soft text-good"
      : "bg-accent-soft text-accent-ink";
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{live ? "Available now" : "In development"}</span>;
}

/** The three layers of Connectly Intelligence and the loop between them. */
export function LayersSection({ id = "how-it-works", tone = "paper" }: { id?: string; tone?: "paper" | "mist" }) {
  return (
    <Section tone={tone} labelledBy={id}>
      <SectionHeading
        id={id}
        title="How Connectly Intelligence works"
        intro="Published data on Northern Nigeria is thin, so we don’t wait for it. Every campaign we run adds verified data, and each new assessment starts from more evidence."
      />
      <ol className="mt-12 grid gap-4 lg:grid-cols-3">
        {LAYERS.map((l, i) => (
          <li key={l.title} className="flex flex-col rounded-xl border border-line bg-paper p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-sm font-semibold text-muted tabular">Layer {i + 1}</span>
              <StatusTag status={l.status} />
            </div>
            <h3 className="mt-4 text-xl font-semibold">{l.title}</h3>
            <p className="mt-2 text-muted">{l.detail}</p>
          </li>
        ))}
      </ol>
      <p className="mt-8 max-w-3xl rounded-lg bg-brand-soft px-5 py-4 text-sm text-ink">
        <span className="font-semibold">How we use AI. </span>
        {PLATFORM.aiRule}{" "}
        <Link href="/market-opportunities#sources" className="font-semibold text-pine underline-offset-4 hover:underline">
          Our data standard
        </Link>
      </p>
    </Section>
  );
}

export function EarlyAccessSection({ title = "Request early access" }: { title?: string }) {
  const sectors = [...INDUSTRIES.map((i) => ({ value: i.slug, label: i.name })), { value: "other", label: "Other" }];
  return (
    <section id="early-access" aria-labelledby="early-access-title" className="scroll-mt-20 border-t border-line bg-paper py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.25fr] lg:px-8">
        <div>
          <h2 id="early-access-title" className="text-3xl font-semibold sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-md text-lg text-muted">
            We’re opening Connectly Intelligence to a small group of companies expanding into Northern Nigeria. Early users shape what we build and which states we cover first.
          </p>
          <ul className="mt-8 space-y-3 text-ink/85">
            <li>Free to join. No commitment.</li>
            <li>We start with the sectors and states early users ask for.</li>
            <li>The assessment and regional data are already open to everyone.</li>
          </ul>
        </div>
        <EarlyAccessForm sectors={sectors} />
      </div>
    </section>
  );
}
