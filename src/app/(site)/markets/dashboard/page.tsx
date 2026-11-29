import type { Metadata } from "next";

import { Dashboard } from "@/components/tools/Dashboard";
import { PageHeader, Section } from "@/components/ui/primitives";
import { STATES } from "@/data/geography";

export const metadata: Metadata = {
  title: "Northern Nigeria intelligence dashboard",
  description: "Interactive map and indicators for the 19 northern states and the FCT. Every figure is traceable to its source; missing data is shown as unavailable.",
  alternates: { canonical: "/markets/dashboard" },
};

export default async function DashboardPage({ searchParams }: PageProps<"/markets/dashboard">) {
  const sp = await searchParams;
  const state = typeof sp.state === "string" && STATES.some((s) => s.slug === sp.state) ? sp.state : undefined;
  return (
    <>
      <PageHeader
        title="Market intelligence dashboard"
        intro="Switch between regions, choose an indicator and select a state. Every figure links to its source and status. Where we have no reliable data, the map says so instead of guessing."
        breadcrumb={[
          { label: "Markets", href: "/markets" },
          { label: "Dashboard", href: "/markets/dashboard" },
        ]}
      />
      <Section tone="mist" className="!pt-10">
        <Dashboard key={state ?? "none"} initialState={state} />
      </Section>
    </>
  );
}
