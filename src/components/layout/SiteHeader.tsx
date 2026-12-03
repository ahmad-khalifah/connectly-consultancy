"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import { ASSESSMENT_PATH, NAV } from "@/lib/site";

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

  const active = (href: string) => pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="Connectly home">
          <Logo className="h-7 w-auto sm:h-8" />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active(item.href) ? "page" : undefined}
                  className={`block rounded-md px-3 py-2 text-[0.9375rem] transition-colors hover:bg-mist ${active(item.href) ? "font-semibold text-ink" : "font-medium text-ink/75"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href={ASSESSMENT_PATH} className="whitespace-nowrap rounded-md bg-brand px-3 py-2 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-brand-deep sm:px-4 sm:text-sm">
            Get an assessment
          </Link>
          <button type="button" className="rounded-md p-2 text-ink md:hidden" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24">
              {open ? <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" /> : <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" />}
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="border-t border-line bg-canvas md:hidden">
        <ul className="px-5 py-2">
          {[{ label: "Home", href: "/" }, ...NAV].map((item) => (
            <li key={item.href} className="border-b border-line last:border-0">
              <Link href={item.href} aria-current={item.href !== "/" && active(item.href) ? "page" : undefined} className="block py-3.5 text-lg font-medium text-ink">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
