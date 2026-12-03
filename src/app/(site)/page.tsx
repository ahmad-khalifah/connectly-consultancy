import Link from "next/link";

import { RequestForm } from "@/components/home/HomeWidgets";
import { NorthMap } from "@/components/home/NorthMap";
import { Container } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { QUALITY_PRINCIPLE } from "@/content/company";
import { mapLayer } from "@/lib/home-data";
import { ASSESSMENT_PATH } from "@/lib/site";

const ONE_LINER = "Connectly Intelligence shows companies where their customers are in Northern Nigeria, and our teams turn those people into active users.";

const STEPS = [
  {
    title: "Find your customers",
    detail: "Connectly Intelligence brings published data and our own field data together, with every source and gap shown, so you know where to start.",
    href: "/platform",
    link: "About Connectly Intelligence",
  },
  {
    title: "Enter the market",
    detail: "We vet local partners, choose distribution routes and plan your launch city by city.",
    href: "/solutions#entry",
    link: "How market entry works",
  },
  {
    title: "Keep them active",
    detail: "Our teams sign up and onboard customers, then follow up until they are using your product, not just signed up.",
    href: "/solutions#acquisition",
    link: "How customer adoption works",
  },
];

export default function Home() {
  const { values, meta } = mapLayer();
  const caseStudy = CASE_STUDIES.find((c) => c.published);

  return (
    <>
      {/* Hero */}
      <section className="bg-canvas">
        <Container className="grid items-center gap-10 pb-16 pt-10 sm:pt-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:pb-24 lg:pt-20">
          <div>
            <h1 className="text-[2.5rem] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[3.4rem] lg:text-[3.75rem]">Most tech stops at Lagos. Your next active users are in the North</h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{ONE_LINER}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={ASSESSMENT_PATH} className="whitespace-nowrap rounded-md bg-brand px-5 py-3.5 text-center font-semibold text-white transition-colors hover:bg-brand-deep">
                Get a market assessment
              </Link>
              <a href="#how" className="whitespace-nowrap rounded-md border border-ink/20 bg-paper px-5 py-3.5 text-center font-semibold text-ink transition-colors hover:border-ink">
                See how it works
              </a>
            </div>
          </div>
          <NorthMap values={values} meta={meta} />
        </Container>
      </section>

      {/* What we do */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-16 border-t border-line bg-paper py-16 sm:py-24">
        <Container>
          <h2 id="how-title" className="max-w-2xl text-3xl sm:text-[2.5rem]">
            What we do, in three steps
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-ink pt-6">
                <p className="mono text-xs text-muted">Step {i + 1}</p>
                <h3 className="mt-2 text-2xl">{s.title}</h3>
                <p className="mt-3 text-muted">{s.detail}</p>
                <Link href={s.href} className="mt-5 inline-block font-semibold text-pine underline underline-offset-4 hover:text-ink">
                  {s.link}
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Principle */}
      <section aria-labelledby="principle" className="border-t border-line bg-mist py-16 sm:py-24">
        <Container>
          <figure>
            <blockquote>
              <p id="principle" className="max-w-4xl font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[3.25rem]">
                {QUALITY_PRINCIPLE.title}
              </p>
              <p className="mt-5 text-xl text-muted sm:text-2xl">{QUALITY_PRINCIPLE.detail}</p>
            </blockquote>
            <figcaption className="mt-6 max-w-2xl text-muted">
              We judge every campaign by the customers still using your product weeks later, and follow up with the ones who stop.
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* Proof */}
      {caseStudy && (
        <section aria-labelledby="proof" className="border-t border-line bg-canvas py-16 sm:py-24">
          <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="text-sm font-semibold text-pine">From the field</p>
              <h2 id="proof" className="mt-3 text-3xl sm:text-[2.5rem]">
                {caseStudy.title}
              </h2>
              <p className="mt-4 text-lg text-muted">{caseStudy.challenge}</p>
              <Link href="/about#experience" className="mt-6 inline-block font-semibold text-pine underline underline-offset-4 hover:text-ink">
                Read the full case study
              </Link>
            </div>
            <ol className="divide-y divide-line self-start rounded-xl border border-line bg-paper">
              {caseStudy.work.map((w, i) => {
                const [head, ...rest] = w.split(": ");
                const body = rest.join(": ");
                return (
                  <li key={w} className="grid grid-cols-[2.5rem_1fr] gap-2 p-5 sm:p-6">
                    <span className="mono pt-1 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block text-lg font-semibold">{head}</span>
                      {body && <span className="mt-1 block text-muted">{body.charAt(0).toUpperCase() + body.slice(1)}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Container>
        </section>
      )}

      {/* Request */}
      <section id="request" aria-labelledby="request-title" className="scroll-mt-16 border-t border-line bg-paper py-16 sm:py-24">
        <span id="early-access" className="block scroll-mt-16" />
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 id="request-title" className="text-3xl sm:text-[2.5rem]">
              Find out where your users are
            </h2>
            <p className="mt-4 text-lg text-muted">Ask for a market assessment, or join early access to our field data tools and client dashboard.</p>
            <dl className="mt-8 space-y-4">
              <div>
                <dt className="mono text-xs text-pine">Live now</dt>
                <dd className="mt-1">
                  Regional data and the Market Opportunity Assessment.{" "}
                  <Link href={ASSESSMENT_PATH} className="font-semibold text-pine underline underline-offset-4 hover:text-ink">
                    Try it yourself
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="mono text-xs text-muted">Early access</dt>
                <dd className="mt-1 text-muted">Field data tools and the client dashboard, in development.</dd>
              </div>
            </dl>
          </div>
          <RequestForm />
        </Container>
      </section>
    </>
  );
}
