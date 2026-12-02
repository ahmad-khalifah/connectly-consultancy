"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import { ASSESSMENT_PATH, NAV } from "@/lib/site";

const DESKTOP = NAV.slice(0, 5);

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-brand-deep text-cream">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="Connectly home">
          <Logo reverse className="h-7 w-auto sm:h-8" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {DESKTOP.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active(item.href) ? "page" : undefined}
                  className={`block rounded px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-accent-light ${active(item.href) ? "text-accent-light" : "text-cream/85"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href={ASSESSMENT_PATH} className="whitespace-nowrap rounded-md bg-accent px-3 py-2 text-[0.8rem] font-semibold text-brand-deep transition-colors hover:bg-accent-light sm:px-4 sm:text-sm">
            Request assessment
          </Link>
          <button type="button" className="rounded-md p-2 lg:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24">
              {open ? <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" /> : <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" />}
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="border-t border-cream/10 bg-brand-deep lg:hidden">
        <ul className="px-5 py-3">
          <li className="border-b border-cream/10">
            <Link href="/" className="block py-3 font-medium">
              Home
            </Link>
          </li>
          {NAV.map((item) => (
            <li key={item.href} className="border-b border-cream/10 last:border-0">
              <Link href={item.href} aria-current={active(item.href) ? "page" : undefined} className="block py-3 font-medium">
                {item.label}
              </Link>
            </li>
          ))}
          <li className="pt-4 pb-2">
            <Link href="/platform#early-access" className="block rounded-md border border-cream px-4 py-3 text-center font-semibold">
              Join dashboard early access
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
