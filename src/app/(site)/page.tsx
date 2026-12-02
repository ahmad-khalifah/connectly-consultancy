import Link from "next/link";

import { StatCard } from "@/components/evidence/Evidence";
import { AssessmentPreview } from "@/components/home/AssessmentPreview";
import { PlatformPreview } from "@/components/platform/PlatformPreview";
import { EarlyAccessSection, LayersSection } from "@/components/platform/sections";
import { ButtonLink, Container, Section, SectionHeading } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { CAPABILITIES, TEAM } from "@/content/company";
import { INDUSTRIES } from "@/content/industries";
import { ADOPTION_STAGES, AVAILABLE_NOW, PLATFORM, PROBLEMS } from "@/content/platform";
import { figure, national, type Figure } from "@/lib/evidence";
import { previewLayers } from "@/lib/platform-preview";
import { ASSESSMENT_PATH, EARLY_ACCESS_PATH } from "@/lib/site";

export default function Home() {
  const caseStudy = CASE_STUDIES.find((c) => c.published);
  const founders = TEAM.filter((m) => m.group === "founders");
  const layers = previewLayers();
  const evidence = [national("mobile-subscriptions"), national("women-own-mobile"), national("women-own-smartphone"), figure("adults-financially-excluded", "zone", "north-west")].filter(
    (f): f is Figure => f !== null,
  );
  const services = CAPABILITIES.filter((c) => c.slug !== "intelligence");

  return (
    <>
      {/* Hero: the platform, with a working preview on published state data */}
      <section className="overflow-hidden bg-brand-deep text-cream">
        <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-24">
          <div>
            <p className="font-display text-lg font-semibold text-accent-light">{PLATFORM.name}</p>
            <h1 className="mt-4 max-w-xl text-[2.6rem] font-semibold leading-[1.03] tracking-tight sm:text-[3.6rem]">{PLATFORM.headline}</h1>
            <p className="mt-6 max-w-lg text-lg text-cream/80 sm:text-xl">{PLATFORM.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={EARLY_ACCESS_PATH} variant="accent">
                Request early access
              </ButtonLink>
              <ButtonLink href={ASSESSMENT_PATH} variant="ghost">
                Try the market assessment
              </ButtonLink>
            </div>
            <p className="mt-8 max-w-md text-sm text-cream/65">{PLATFORM.status}</p>
          </div>
          {layers.length > 0 ? <PlatformPreview layers={layers} /> : <AssessmentPreview />}
        </Container>
      </section>

      {/* The problem */}
      <Section labelledBy="problem">
        <SectionHeading
          id="problem"
          title="Why tech stays in Lagos"
          intro="Most Nigerian tech products launch in Lagos and the South and stop there, leaving the 19 northern states and the FCT behind. Three things hold companies back."
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-3">
          {PROBLEMS.map((p) => (
            <li key={p.title} className="flex flex-col bg-paper p-6 sm:p-8">
              <h3 className="text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-muted">{p.detail}</p>
              <p className="mt-6 border-t border-line pt-4 text-sm">
                <span className="font-semibold text-pine">What we do: </span>
                {p.answer}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <LayersSection tone="mist" />

      {/* Available now */}
      <Section labelledBy="now">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <SectionHeading id="now" title="Use it today" intro="Two parts of Connectly Intelligence are open now, built only on figures that meet our data standard." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {AVAILABLE_NOW.map((a) => (
              <article key={a.title} className="flex flex-col rounded-xl border border-line p-6 sm:p-7">
                <h3 className="text-xl font-semibold">{a.title}</h3>
                <p className="mt-2 text-muted">{a.detail}</p>
                <div className="mt-auto pt-6">
                  <ButtonLink href={a.href} variant="secondary">
                    {a.cta}
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {evidence.map((f) => (
            <StatCard key={`${f.indicator.id}-${f.observation.geo.id}`} f={f} />
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          A sample of what’s inside: phones are common, smartphones and bank accounts far less so. That gap decides how a product should reach people.
        </p>
      </Section>

      {/* Services that act on the intelligence */}
      <Section tone="pine" labelledBy="services">
        <SectionHeading id="services" light title="Then we help you act on it" intro="Data tells you where to go. Our teams on the ground help you get there and win customers who keep using your product." />
        <div className="mt-12 grid gap-px overflow-hidden rounded-xl bg-cream/15 md:grid-cols-2">
          {services.map((c) => (
            <article key={c.slug} className="flex flex-col bg-brand-deep p-7 sm:p-9">
              <h3 className="text-2xl font-semibold text-cream">{c.name}</h3>
              <p className="mt-3 text-cream/80">{c.oneLine}</p>
              <ul className="mt-6 space-y-2 border-t border-cream/15 pt-5 text-sm text-cream/90">
                {c.services.map((s) => (
                  <li key={s.name}>{s.name}</li>
                ))}
              </ul>
              <Link href={`/solutions#${c.slug}`} className="mt-auto pt-8 text-sm font-semibold text-accent-light underline-offset-4 hover:underline">
                More on {c.name.toLowerCase()}
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-14">
          <h3 className="text-2xl font-semibold text-cream">Sign-ups aren’t the goal. Users are.</h3>
          <p className="mt-2 max-w-2xl text-cream/75">A campaign that signs up thousands of people who never come back has failed. We measure every campaign by the last stage.</p>
          <ol className="mt-8 grid gap-3 md:grid-cols-3">
            {ADOPTION_STAGES.map((s, i) => (
              <li key={s.title} className={`rounded-xl p-6 ${i === ADOPTION_STAGES.length - 1 ? "bg-accent text-ink" : "bg-cream/10 text-cream"}`}>
                <span className="font-display text-sm font-semibold tabular opacity-80">Stage {i + 1}</span>
                <p className="mt-2 text-xl font-semibold">{s.title}</p>
                <p className={`mt-1 text-sm ${i === ADOPTION_STAGES.length - 1 ? "text-ink/85" : "text-cream/75"}`}>{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Industries */}
      <Section labelledBy="industries">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="industries" title="Built for your sector" intro="Each sector page shows the indicators that matter for that sector, and the data we don’t have yet." />
          <ButtonLink href="/industries" variant="secondary">
            All industries
          </ButtonLink>
        </div>
        <ul className="mt-10 flex flex-wrap gap-3">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="inline-block rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:border-brand hover:bg-brand hover:text-white">
                {i.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Experience and team */}
      <Section tone="mist" labelledBy="experience">
        <div className="grid gap-12 lg:grid-cols-2">
          {caseStudy && (
            <div>
              <SectionHeading id="experience" title="Experience on the ground" />
              <article className="mt-8 rounded-xl bg-paper p-7 sm:p-8">
                <p className="text-sm font-medium text-accent-ink">Mobility and transportation</p>
                <h3 className="mt-2 text-2xl font-semibold">{caseStudy.title}</h3>
                <p className="mt-4 text-muted">{caseStudy.summary}</p>
                <ButtonLink href="/about#experience" variant="secondary" className="mt-7">
                  Read about the work
                </ButtonLink>
              </article>
            </div>
          )}
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">Founding team</h2>
            <ul className="mt-8 space-y-3">
              {founders.map((m) => (
                <li key={m.slug} className="flex items-center gap-4 rounded-xl bg-paper p-4">
                  <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand font-display font-semibold text-cream">
                    {m.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <span>
                    <span className="block font-semibold">{m.name}</span>
                    <span className="block text-sm text-muted">{m.title}</span>
                  </span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/about#team" variant="secondary" className="mt-6">
              Meet the team
            </ButtonLink>
          </div>
        </div>
      </Section>

      <EarlyAccessSection />
    </>
  );
}
