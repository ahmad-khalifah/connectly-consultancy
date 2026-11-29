import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ButtonLink, Container } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <>
    <SiteHeader />
    <main id="main" className="flex-1">
    <Container className="py-24">
      <h1 className="text-4xl font-semibold">This page does not exist</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">The link may be out of date, or the address mistyped. Try the market coverage pages or go back to the homepage.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Go to the homepage</ButtonLink>
        <ButtonLink href="/markets" variant="secondary">See market coverage</ButtonLink>
      </div>
    </Container>
    </main>
    <SiteFooter />
    </>
  );
}
