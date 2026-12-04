import Link from "next/link";

import { Logo } from "@/components/ui/Logo";
import { COMPANY } from "@/content/company";
import { PHOTOS } from "@/content/photos";

const COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Our team", href: "/about#team" },
      { label: "Experience", href: "/about#experience" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "What we do",
    links: [
      { label: "Connectly Intelligence", href: "/platform" },
      { label: "What we do", href: "/solutions" },
      { label: "Industries", href: "/industries" },
      { label: "Market Opportunities", href: "/market-opportunities" },
      { label: "Market assessment", href: "/market-opportunities/assessment" },
    ],
  },
  {
    title: "Data",
    links: [
      { label: "Sources and standards", href: "/market-opportunities#sources" },
      { label: "Privacy notice", href: "/privacy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-cream/10 bg-brand-deep text-cream">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo reverse className="h-8 w-auto" />
            <p className="mt-4 max-w-xs text-sm text-cream/70">{COMPANY.positioning}</p>
            <address className="mt-5 text-sm not-italic text-cream/70">
              {COMPANY.legalName}
              <br />
              {COMPANY.address.join(", ")}
              {COMPANY.email && (
                <>
                  <br />
                  <a className="text-accent-light underline-offset-2 hover:underline" href={`mailto:${COMPANY.email}`}>
                    {COMPANY.email}
                  </a>
                </>
              )}
            </address>
          </div>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-sans text-sm font-semibold text-cream">{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-cream/70 hover:text-accent-light">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/70 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY.legalName}. <Link href="/privacy" className="underline-offset-2 hover:underline">Privacy notice</Link>
          </p>
          <p>Figures on this site come from the sources named beside them.</p>
        </div>
        <p data-credits className="mt-4 text-xs text-cream/70">
          Photographs: field team, Connectly.{" "}
          {Object.values(PHOTOS).map((p, i, all) => (
            <span key={p.page}>
              <a href={p.page} className="underline underline-offset-2 hover:text-cream">
                {p.caption.replace(/\.$/, "")}
              </a>{" "}
              by {p.author}
              {i < all.length - 1 ? ", " : ""}
            </span>
          ))}
          , via Wikimedia Commons,{" "}
          <a href={PHOTOS.sabonGari.licence.url} className="underline underline-offset-2 hover:text-cream">
            {PHOTOS.sabonGari.licence.name}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
