import type { Metadata } from "next";
import Image from "next/image";

import { ContactBand, PageHeader, Section, SectionHeading } from "@/components/ui/primitives";
import { TEAM, type TeamMember } from "@/content/company";

export const metadata: Metadata = {
  title: "Our team",
  description: "The founders and department heads of Connectly Technologies.",
  alternates: { canonical: "/team" },
};

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

function Profile({ m }: { m: TeamMember }) {
  return (
    <article id={m.slug} className="scroll-mt-20">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/5] rounded-lg bg-mist">
        {m.photo ? (
          <Image src={m.photo} alt={`${m.name}, ${m.title}`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
        ) : (
          <div className="grid h-full place-items-center bg-[linear-gradient(160deg,var(--color-brand-soft),var(--color-indigo-soft))]">
            <span aria-hidden className="font-display text-6xl font-semibold text-brand/70">
              {initials(m.name)}
            </span>
            <span className="sr-only">Photograph to be added</span>
          </div>
        )}
      </div>
      <h3 className="mt-5 text-xl font-semibold">{m.name}</h3>
      <p className="text-sm font-medium text-gold-ink">{m.title}</p>
      <p className="mt-3 text-muted">{m.bio}</p>
    </article>
  );
}

export default function TeamPage() {
  const founders = TEAM.filter((m) => m.group === "founders");
  const leads = TEAM.filter((m) => m.group === "leads");
  return (
    <>
      <PageHeader title="Our team" intro="Connectly is led by its three co-founders, with department heads for AI and data engineering, market intelligence, and growth and partnerships." />
      <Section labelledBy="founders">
        <SectionHeading id="founders" title="Founders" />
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {founders.map((m) => (
            <Profile key={m.slug} m={m} />
          ))}
        </div>
      </Section>
      <Section tone="mist" labelledBy="leads">
        <SectionHeading id="leads" title="Department heads" />
        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((m) => (
            <Profile key={m.slug} m={m} />
          ))}
        </div>
      </Section>
      <ContactBand title="Work with the team" />
    </>
  );
}
