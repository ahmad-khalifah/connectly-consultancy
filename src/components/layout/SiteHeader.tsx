"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/ui/Logo";
import { NAV } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Close menus after navigation (state adjusted during render, as React recommends).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setOpenMenu(null);
  }

  useEffect(() => {
    if (!open && !openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, openMenu]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Link href="/" className="shrink-0" aria-label="Connectly home">
          <Logo className="h-8 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li
                key={item.href}
                className="relative"
                onMouseEnter={() => item.children && setOpenMenu(item.label)}
                onMouseLeave={() => item.children && setOpenMenu(null)}
              >
                {item.children ? (
                  <>
                    <button
                      type="button"
                      aria-expanded={openMenu === item.label}
                      aria-controls={`menu-${item.label}`}
                      onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                      className={`flex items-center gap-1 rounded px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-brand ${isActive(item.href) ? "text-brand" : "text-ink"}`}
                    >
                      {item.label}
                      <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className={`transition-transform ${openMenu === item.label ? "rotate-180" : ""}`}>
                        <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </button>
                    <div
                      id={`menu-${item.label}`}
                      hidden={openMenu !== item.label}
                      className="absolute left-0 top-full w-72 pt-2"
                    >
                      <ul className="rounded-md border border-line bg-paper p-2 shadow-[0_12px_32px_-12px_rgba(28,23,25,0.25)]">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="block rounded px-3 py-2.5 hover:bg-mist">
                              <span className="block font-medium text-ink">{c.label}</span>
                              {c.detail && <span className="block text-sm text-muted">{c.detail}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`block rounded px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-brand ${isActive(item.href) ? "text-brand" : "text-ink"}`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            className="hidden rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-deep sm:inline-block"
          >
            Discuss your expansion
          </Link>
          <button
            type="button"
            className="rounded-md p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24">
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-paper lg:hidden">
        <ul className="px-5 py-4">
          {NAV.map((item) => (
            <li key={item.href} className="border-b border-line last:border-0">
              <Link href={item.href.split("#")[0]} className="block py-3 font-medium">
                {item.label}
              </Link>
              {item.children && (
                <ul className="pb-3 pl-4">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="block py-1.5 text-muted">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
          <li className="pt-4">
            <Link href="/contact" className="block rounded-md bg-brand px-4 py-3 text-center font-semibold text-white">
              Discuss your expansion
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
