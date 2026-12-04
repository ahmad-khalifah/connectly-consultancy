import Image from "next/image";
import Link from "next/link";

import { RequestForm } from "@/components/home/HomeWidgets";
import { NorthMap } from "@/components/home/NorthMap";
import { Container } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { QUALITY_PRINCIPLE } from "@/content/company";
import { INDUSTRIES } from "@/content/industries";
import { PHOTOS } from "@/content/photos";
import { mapLayer } from "@/lib/home-data";
import { ASSESSMENT_PATH } from "@/lib/site";

import fieldTeam from "../../../public/images/field-team.jpg";

const STEPS = [
  {
    title: "Find your customers",
    detail: "Connectly Intelligence shows where demand is, with every source and every gap named.",
    href: "/platform",
    link: "Connectly Intelligence",
  },
  {
    title: "Enter the community",
    detail: "We vet local partners and agents, and plan your launch town by town.",
    href: "/solutions#entry",
    link: "Market entry",
  },
  {
    title: "Keep them active",
    detail: "Our field team onboards people, then follows up until they use your product.",
    href: "/solutions#acquisition",
    link: "Customer adoption",
  },
];

const SECTORS = ["fintech", "healthtech", "edtech", "agritech", "mobility"];

export default function Home() {
  const { values, meta } = mapLayer();
  const caseStudy = CASE_STUDIES.find((c) => c.published);
  const sectors = INDUSTRIES.filter((i) => SECTORS.includes(i.slug));

  return (
    <>
      {/* Hero: the field team at work */}
      <section className="bg-canvas">
        <Container className="grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:py-14">
          <div className="max-w-xl">
            <h1 className="text-[2.75rem] leading-[0.98] sm:text-[4rem] lg:text-[4.75rem]">Take your startup beyond Lagos</h1>
            <p className="mt-6 max-w-[34ch] text-xl leading-snug text-muted sm:text-[1.375rem]">We win you active users in Northern Nigeria&rsquo;s underserved communities.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#request" className="key inline-flex items-center justify-center whitespace-nowrap bg-brand px-6 font-medium text-white hover:bg-ink-2">
                Talk to our team
              </a>
              <Link href={ASSESSMENT_PATH} className="key key-light inline-flex items-center justify-center whitespace-nowrap border border-line bg-paper px-6 font-medium text-ink hover:border-ink">
                Get a market assessment
              </Link>
            </div>
          </div>
          <figure>
            <div className="relative aspect-[4/5] max-h-[min(78vh,720px)] w-full overflow-hidden rounded-[10px] sm:aspect-[5/4] lg:aspect-[4/5]">
              <Image
                src={fieldTeam}
                alt="Two members of the Connectly field team in blue vests walking through a market corridor between fabric stalls"
                fill
                priority
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover object-[50%_40%] [filter:contrast(1.06)_saturate(0.94)]"
              />
            </div>
            <figcaption className="mt-2 text-[0.8125rem] text-muted">Our field team at work in a market.</figcaption>
          </figure>
        </Container>
      </section>

      {/* Signature: the survey sheet */}
      <section id="map" aria-labelledby="map-title" className="border-t border-ink bg-paper py-16 sm:py-24">
        <Container>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <h2 id="map-title" className="text-[2.25rem] sm:text-[3rem]">
              See where your customers are
            </h2>
            <p className="max-w-[46ch] text-lg text-muted lg:justify-self-end">
              Published figures for every northern state, with the source beside each. Our own field records join them as campaigns run.
            </p>
          </div>
          <div className="mt-10">
            <NorthMap values={values} meta={meta} />
          </div>
          <Link href="/market-opportunities" className="mt-6 inline-block font-medium text-ink underline underline-offset-4 hover:text-ink-2">
            Explore the market data
          </Link>
        </Container>
      </section>

      {/* Principle, over Sabon Gari Market */}
      <section aria-labelledby="principle" className="relative isolate overflow-hidden bg-ink text-paper">
        {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph served by Wikimedia Commons */}
        <img
          src={PHOTOS.sabonGari.src}
          alt={PHOTOS.sabonGari.alt}
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover [filter:contrast(1.06)_saturate(0.9)]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--color-scrim)_0%,var(--color-scrim-mid)_55%,var(--color-scrim-soft)_100%)]" />
        <Container className="py-24 sm:py-36">
          <h2 id="principle" className="max-w-[18ch] text-[2.25rem] text-paper sm:text-[3.5rem]">
            {QUALITY_PRINCIPLE.title}
          </h2>
          <p className="mt-5 text-xl text-paper/85 sm:text-2xl">{QUALITY_PRINCIPLE.detail}</p>
          <p className="mt-10 text-[0.8125rem] text-paper/70">{PHOTOS.sabonGari.caption}</p>
        </Container>
      </section>

      {/* How we work */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-16 bg-canvas py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <h2 id="how-title" className="text-[2.25rem] sm:text-[3rem]">
              How we work with startups
            </h2>
            <p className="mt-4 max-w-[40ch] text-lg text-muted">For new tech products that people in the North need, and that Lagos teams struggle to reach.</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sectors">
              {sectors.map((s) => (
                <li key={s.slug}>
                  <Link href={`/industries/${s.slug}`} className="inline-flex min-h-10 items-center rounded-md border border-line bg-paper px-3 text-sm font-medium hover:border-ink">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ol className="ruled">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-6 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:items-baseline">
                <span className="num text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[1.5rem]">{s.title}</h3>
                  <p className="mt-1.5 text-muted">{s.detail}</p>
                </div>
                <Link href={s.href} className="col-start-2 text-sm font-medium underline underline-offset-4 hover:text-ink-2 sm:col-start-3">
                  {s.link}
                </Link>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Proof: the keke record */}
      {caseStudy && (
        <section aria-labelledby="proof" className="border-t border-line bg-paper py-16 sm:py-24">
          <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <figure className="order-2 lg:order-1">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-mist">
                {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph served by Wikimedia Commons */}
                <img src={PHOTOS.kekeMinna.src} alt={PHOTOS.kekeMinna.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover [filter:contrast(1.06)_saturate(0.94)]" />
              </div>
              <figcaption className="mt-2 text-[0.8125rem] text-muted">{PHOTOS.kekeMinna.caption}</figcaption>
            </figure>
            <div className="order-1 lg:order-2">
              <h2 id="proof" className="text-[2.25rem] sm:text-[3rem]">
                From the field
              </h2>
              <article className="mt-8 overflow-hidden rounded-[14px] bg-paper shadow-[0_0_0_1px_var(--color-ink),0_24px_44px_-20px_var(--color-lift)]">
                <header className="bg-ink px-5 py-3 text-paper">
                  <h3 className="text-[1.25rem] tracking-[-0.02em] text-paper">{caseStudy.title}</h3>
                </header>
                <dl className="notebook">
                  {caseStudy.work.map((w) => {
                    const [head, ...rest] = w.split(": ");
                    const body = rest.join(": ");
                    return (
                      <div key={w} className="border-b border-ink px-5 py-3.5 last:border-b-0">
                        <dt className="font-medium">{head}</dt>
                        {body && <dd className="mt-0.5 text-sm text-muted">{body.charAt(0).toUpperCase() + body.slice(1)}</dd>}
                      </div>
                    );
                  })}
                  <div className="px-5 py-3.5">
                    <dt className="font-medium">Results</dt>
                    <dd className="mt-0.5 text-sm text-muted">Not published yet. We show figures only once the client agrees.</dd>
                  </div>
                </dl>
              </article>
              <Link href="/about#experience" className="mt-6 inline-block font-medium underline underline-offset-4 hover:text-ink-2">
                Read the case study
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Request */}
      <section id="request" aria-labelledby="request-title" className="scroll-mt-16 border-t border-ink bg-canvas py-16 sm:py-24">
        <span id="early-access" className="block scroll-mt-16" />
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <h2 id="request-title" className="text-[2.25rem] sm:text-[3rem]">
              Tell us where you want to grow
            </h2>
            <p className="mt-4 max-w-[40ch] text-lg text-muted">Ask for a market assessment, or join early access to our field data tools and client dashboard.</p>
            <dl className="ruled mt-8 text-[0.9375rem]">
              <div className="py-3">
                <dt className="font-medium">Live now</dt>
                <dd className="text-muted">
                  Regional data and the market assessment.{" "}
                  <Link href={ASSESSMENT_PATH} className="font-medium text-ink underline underline-offset-4">
                    Try it yourself
                  </Link>
                </dd>
              </div>
              <div className="py-3">
                <dt className="font-medium">Early access</dt>
                <dd className="text-muted">Field data tools and the client dashboard, in development.</dd>
              </div>
            </dl>
          </div>
          <RequestForm />
        </Container>
      </section>
    </>
  );
}
