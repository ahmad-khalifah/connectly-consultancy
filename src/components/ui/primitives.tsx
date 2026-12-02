import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 lg:px-8 ${className}`}>{children}</div>;
}

export function Section({
  children,
  tone = "paper",
  className = "",
  id,
  labelledBy,
}: {
  children: ReactNode;
  tone?: "paper" | "mist" | "pine" | "brand";
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    paper: "bg-paper",
    mist: "bg-mist",
    pine: "bg-brand-deep text-cream",
    brand: "bg-brand text-cream",
  };
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-16 sm:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

type ButtonVariant = "primary" | "secondary" | "light" | "ghost" | "accent";

const BUTTON: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-deep",
  secondary: "border border-ink/20 bg-paper text-ink hover:border-ink",
  light: "bg-white text-brand-deep hover:bg-accent-soft",
  ghost: "border border-cream/40 text-cream hover:border-cream hover:bg-white/10",
  accent: "bg-accent text-brand-deep hover:bg-accent-light",
};

export function ButtonLink({ href, children, variant = "primary", className = "" }: { href: string; children: ReactNode; variant?: ButtonVariant; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center justify-center rounded-md px-5 py-3 text-[0.9375rem] font-semibold transition-colors ${BUTTON[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function buttonClass(variant: ButtonVariant = "primary") {
  return `inline-flex items-center justify-center rounded-md px-5 py-3 text-[0.9375rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON[variant]}`;
}

export function PageHeader({ title, intro, children, breadcrumb }: { title: string; intro?: string; children?: ReactNode; breadcrumb?: { label: string; href: string }[] }) {
  return (
    <div className="border-b border-line bg-paper">
      <Container className="pb-12 pt-12 sm:pb-16 sm:pt-16">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
            <ol className="flex flex-wrap gap-2">
              {breadcrumb.map((b, i) => (
                <li key={b.href} className="flex gap-2">
                  <Link href={b.href} className="hover:text-brand">
                    {b.label}
                  </Link>
                  {i < breadcrumb.length - 1 && <span aria-hidden>/</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="max-w-4xl text-4xl font-semibold text-ink sm:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-muted">{intro}</p>}
        {children}
      </Container>
    </div>
  );
}

export function SectionHeading({ id, title, intro, light = false }: { id?: string; title: string; intro?: string; light?: boolean }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className={`text-3xl font-semibold sm:text-4xl ${light ? "text-cream" : "text-ink"}`}>
        {title}
      </h2>
      {intro && <p className={`mt-4 text-lg ${light ? "text-cream/75" : "text-muted"}`}>{intro}</p>}
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  const t = tone === "warn" ? "border-warn/30 bg-warn-soft text-ink" : "border-pine/20 bg-pine-soft text-ink";
  return <div className={`rounded-md border px-4 py-3 text-sm ${t}`}>{children}</div>;
}

export function ContactBand({ title = "Ready to reach customers in Northern Nigeria?", intro = "Tell us what you’re building and who you want to reach. We’ll come back with a practical view on where to start." }: { title?: string; intro?: string }) {
  return (
    <section className="bg-brand py-16 text-cream sm:py-20" aria-labelledby="contact-band">
      <Container className="grid items-end gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h2 id="contact-band" className="text-3xl font-semibold sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-cream/80">{intro}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <ButtonLink href="/contact" variant="accent">
            Talk to our team
          </ButtonLink>
          <ButtonLink href="/market-opportunities" variant="ghost">
            Explore market opportunities
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
