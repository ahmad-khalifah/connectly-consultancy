import Link from "next/link";

import { Logo } from "@/components/ui/Logo";
import { requireAdmin } from "@/lib/server/auth";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/admin" aria-label="Admin home">
              <Logo className="h-7 w-auto" />
            </Link>
            <span className="hidden text-sm text-muted sm:inline">Enquiries</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-muted sm:inline">{admin.email}</span>
            <Link href="/" className="text-pine hover:underline">
              View site
            </Link>
            <form action="/api/admin/logout" method="post">
              <button type="submit" className="rounded border border-line px-3 py-1.5 hover:border-ink">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 lg:px-8">
        {children}
      </main>
    </>
  );
}
