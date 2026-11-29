import Link from "next/link";
import { notFound } from "next/navigation";

import { EnquiryControls } from "@/components/admin/EnquiryControls";
import { ENQUIRY_TYPES } from "@/content/company";
import { getEnquiry } from "@/lib/enquiry/store";
import { hasDatabase } from "@/lib/server/db";

export const metadata = { title: "Enquiry" };

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const { id } = await params;
  if (!hasDatabase()) notFound();
  const data = await getEnquiry(id);
  if (!data) notFound();
  const { enquiry: e, events } = data;
  const rows: [string, React.ReactNode][] = [
    ["Type", ENQUIRY_TYPES.find((t) => t.value === e.type)?.label ?? e.type],
    ["Name", e.name],
    ["Email", <a key="e" href={`mailto:${e.email}`} className="text-pine hover:underline">{e.email}</a>],
    ["Company", e.company],
    ["Role", e.role || "Not given"],
    ["Phone", e.phone ? <a key="p" href={`tel:${e.phone.replace(/[^+\d]/g, "")}`} className="text-pine hover:underline">{e.phone}</a> : "Not given"],
    ["Website", e.website || "Not given"],
    ["Received", fmt.format(e.created_at)],
    ["Team notified", e.notified_at ? fmt.format(e.notified_at) : "No email sent"],
    ["Confirmation sent", e.confirmed_at ? fmt.format(e.confirmed_at) : "No email sent"],
  ];
  return (
    <div className="space-y-8">
      <Link href="/admin" className="text-sm text-pine hover:underline">
        All enquiries
      </Link>
      <h1 className="text-3xl font-semibold">{e.company}</h1>
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-lg border border-line bg-paper p-6">
            <h2 className="text-lg font-semibold">Message</h2>
            <p className="mt-3 whitespace-pre-wrap">{e.message}</p>
          </section>
          {e.tool_summary && (
            <section className="rounded-lg border border-line bg-paper p-6">
              <h2 className="text-lg font-semibold">{e.tool_name === "market-opportunity-assessment" ? "Market Opportunity Assessment" : "Attached tool report"}</h2>
              <p className="mt-1 text-sm text-muted">As generated for the visitor and sent with the enquiry.</p>
              <pre className="mt-4 max-h-[32rem] overflow-auto whitespace-pre-wrap rounded bg-mist p-4 text-sm">{e.tool_summary}</pre>
            </section>
          )}
          <section className="rounded-lg border border-line bg-paper p-6">
            <h2 className="text-lg font-semibold">History</h2>
            <ol className="mt-3 space-y-2 text-sm">
              {events.map((ev) => (
                <li key={ev.id} className="flex flex-wrap gap-x-3">
                  <span className="text-muted">{fmt.format(ev.at)}</span>
                  <span>
                    {ev.action}
                    {ev.detail && `: ${ev.detail}`}
                  </span>
                  <span className="text-muted">by {ev.actor}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <aside className="space-y-6">
          <EnquiryControls id={e.id} status={e.status} notes={e.notes} />
          <dl className="space-y-3 rounded-lg border border-line bg-paper p-6 text-sm">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt className="font-semibold">{k}</dt>
                <dd className="break-words text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
