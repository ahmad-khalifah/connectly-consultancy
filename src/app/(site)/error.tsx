"use client";

import { buttonClass, Container } from "@/components/ui/primitives";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-24">
      <h1 className="text-4xl font-semibold">Something went wrong loading this page</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">Try again. If the problem continues, use the contact page to let us know.</p>
      <button type="button" onClick={reset} className={`mt-8 ${buttonClass("primary")}`}>Try again</button>
    </Container>
  );
}
