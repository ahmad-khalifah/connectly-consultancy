import type { Metadata } from "next";
import Image from "next/image";

import { ContactBand, Notice, PageHeader, Section, SectionHeading } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { COMPANY, TEAM, type TeamMember } from "@/content/company";
import { PHOTOS } from "@/content/photos";

export const metadata: Metadata = {
  title: "About Us",
  description: "Connectly is a market access, market intelligence and business expansion company helping technology companies and startups enter and grow across Northern Nigeria.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  { title: "Commercial first", detail: "We start from your product and your customers, not from maps or administrative data. Everything we research has to answer a business question." },
  { title: "Evidence you can check", detail: "Every figure we show names its source, its year and who it describes. If reliable data does not exist, we say so and plan the research to fill the gap." },
  { title: "Local by default", detail: "Markets are made by people: traders, associations, community leaders and institutions. Our work starts with them." },
  { title: "Measure what lasts", detail: "A sign-up is a promise. A returning customer is proof. We stay with you until customers are using your product, not just until the report is delivered." },
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

function Profile({ m, large }: { m: TeamMember; large?: boolean }) {
  return (
    <article className="flex gap-5">
      <div className={`relative shrink-0 overflow-hidden rounded-xl bg-brand ${large ? "h-24 w-24" : "h-16 w-16"}`}>
        {m.photo ? (
          <Image src={m.photo} alt={`${m.name}, ${m.title}`} fill sizes="96px" className="object-cover" />
        ) : (
          <span aria-hidden className={`grid h-full place-items-center font-display font-semibold text-cream ${large ? "text-2xl" : "text-lg"}`}>
            {initials(m.name)}
          </span>
        )}
      </div>
      <div>
        <h3 className={`${large ? "text-xl" : "text-lg"} font-semibold`}>{m.name}</h3>
        <p className="text-sm font-medium text-pine">{m.title}</p>
        <p className="mt-2 text-muted">{m.bio}</p>
      </div>
    </article>
  );
}

export default function AboutPage() {
  const founders = TEAM.filter((m) => m.group === "founders");
  const leads = TEAM.filter((m) => m.group === "leads");
  const cs = CASE_STUDIES.find((c) => c.published);
  return (
    <>
      <PageHeader
        title="We help new tech startups reach Northern Nigeria"
        intro={`${COMPANY.legalName} helps new tech startups reach underserved communities in Northern Nigeria and turn them into active users, with market intelligence, market entry and field teams that stay until people use the product.`}
      />
      <figure className="mx-auto w-full max-w-7xl px-5 pt-10 lg:px-8">
        <div className="relative aspect-[21/9] overflow-hidden rounded-[10px] bg-mist">
          {/* eslint-disable-next-line @next/next/no-img-element -- licensed photograph served by Wikimedia Commons */}
          <img src={PHOTOS.dawanau.src} alt={PHOTOS.dawanau.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[50%_55%] [filter:contrast(1.06)_saturate(0.94)]" />
        </div>
        <figcaption className="mt-2 text-[0.8125rem] text-muted">{PHOTOS.dawanau.caption}</figcaption>
      </figure>
      <Section labelledBy="how-we-work">
        <SectionHeading id="how-we-work" title="How we work" />
        <div className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="border-l-2 border-ink/30 pl-5">
              <h3 className="text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-muted">{p.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      {cs && (
        <Section tone="mist" id="experience" labelledBy="experience-h" className="scroll-mt-16">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <SectionHeading id="experience-h" title="Experience" intro="An example of our work on the ground." />
            <article className="rounded-xl bg-paper p-7 sm:p-9">
              <p className="text-sm font-medium text-pine">Mobility and transportation</p>
              <h3 className="mt-2 text-2xl font-semibold">{cs.title}</h3>
              <p className="mt-4">{cs.challenge}</p>
              <h4 className="mt-6 font-semibold">What the work involved</h4>
              <ul className="mt-3 space-y-2">
                {cs.work.map((w) => (
                  <li key={w} className="border-l-2 border-ink/30 pl-4 text-ink/90">
                    {w}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Notice>The client is not named and performance figures are not published without the client’s agreement. We are happy to discuss the work in conversation.</Notice>
              </div>
            </article>
          </div>
        </Section>
      )}

      <Section id="team" labelledBy="team-h" className="scroll-mt-16">
        <SectionHeading id="team-h" title="Our team" />
        <h3 className="mt-10 text-sm font-semibold text-muted">Founders</h3>
        <div className="mt-5 grid gap-10 lg:grid-cols-3">
          {founders.map((m) => (
            <Profile key={m.slug} m={m} large />
          ))}
        </div>
        <h3 className="mt-14 text-sm font-semibold text-muted">Department heads</h3>
        <div className="mt-5 grid gap-10 lg:grid-cols-3">
          {leads.map((m) => (
            <Profile key={m.slug} m={m} />
          ))}
        </div>
      </Section>
      <ContactBand title="Work with the team" />
    </>
  );
}
