import { redirect } from "next/navigation";

import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { authConfigured, currentAdmin } from "@/lib/server/auth";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  const configured = authConfigured();
  return (
    <main id="main" className="grid flex-1 place-items-center px-5 py-16">
      <div className="w-full max-w-sm rounded-lg border border-line bg-paper p-8">
        <Logo className="h-8 w-auto" />
        <h1 className="mt-6 text-2xl font-semibold">Sign in to manage enquiries</h1>
        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-4 text-sm text-muted">
            Admin sign-in is not configured. Set <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD_HASH</code> and <code>SESSION_SECRET</code> (see README).
          </p>
        )}
      </div>
    </main>
  );
}
