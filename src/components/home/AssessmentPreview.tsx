import Link from "next/link";

import { StatusPill } from "@/components/evidence/Evidence";
import { displayName, getState } from "@/data/geography";
import { figure, formatValue, national, type Figure } from "@/lib/evidence";
import { ASSESSMENT_PATH } from "@/lib/site";

/** A worked example of assessment output, built only from published figures. */
export function AssessmentPreview() {
  const states = ["kano", "kaduna", "katsina"].map((s) => figure("women-bank-or-mobile-financial", "state", s)).filter((f): f is Figure => f !== null);
  const nwExcluded = figure("adults-financially-excluded", "zone", "north-west");
  const natExcluded = national("adults-financially-excluded");
  const smartphone = national("women-own-smartphone");
  const phone = national("women-own-mobile");

  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[28px] bg-[radial-gradient(120%_80%_at_80%_0%,var(--color-accent-soft),transparent_60%),radial-gradient(90%_70%_at_0%_100%,var(--color-brand-soft),transparent_60%)]" />
      <article className="overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_30px_60px_-30px_rgba(14,59,46,0.35)]">
        <header className="flex items-center justify-between border-b border-line bg-mist px-5 py-3">
          <div>
            <p className="text-xs text-muted">Market Opportunity Assessment</p>
            <p className="font-display text-lg font-semibold">Example: a payments app, North West</p>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-ink">Example</span>
        </header>
        <div className="space-y-5 p-5">
          {states.length > 0 && (
            <section>
              <p className="text-sm font-medium">Women 15–49 with a bank account or using a phone for financial transactions</p>
              <ul className="mt-3 space-y-2">
                {states.map((f) => (
                  <li key={f.observation.geo.id} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-3 text-sm">
                    <span className="text-muted">{displayName(getState(f.observation.geo.id)!)}</span>
                    <span className="h-2 rounded-full bg-line">
                      <span className="block h-2 rounded-full bg-brand" style={{ width: `${f.observation.value}%` }} />
                    </span>
                    <span className="tabular text-right font-semibold">{formatValue(f)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                NDHS 2024 <StatusPill status={states[0].observation.verification} />
              </p>
            </section>
          )}
          <div className="grid grid-cols-2 gap-3">
            {nwExcluded && natExcluded && (
              <div className="rounded-lg bg-mist p-3">
                <p className="font-display text-2xl font-semibold tabular">{formatValue(nwExcluded)}</p>
                <p className="text-xs text-muted">of adults (18+) in the North West are financially excluded, against {formatValue(natExcluded)} nationally. EFInA A2F 2023</p>
              </div>
            )}
            {smartphone && phone && (
              <div className="rounded-lg bg-mist p-3">
                <p className="font-display text-2xl font-semibold tabular">{formatValue(smartphone)}</p>
                <p className="text-xs text-muted">of women 15–49 own a smartphone; {formatValue(phone)} own any phone. National, NDHS 2024</p>
              </div>
            )}
          </div>
          <div className="rounded-lg border border-accent/40 bg-accent-soft p-3 text-sm">
            <p className="font-semibold text-accent-ink">Assumption to test</p>
            <p className="mt-1 text-ink/90">A smartphone-only app will miss many women who own a basic phone. Plan for agent-assisted or USSD onboarding.</p>
          </div>
        </div>
        <footer className="border-t border-line px-5 py-3 text-sm">
          <Link href={ASSESSMENT_PATH} className="font-semibold text-brand underline-offset-4 hover:underline">
            Run an assessment for your product
          </Link>
        </footer>
      </article>
    </div>
  );
}
