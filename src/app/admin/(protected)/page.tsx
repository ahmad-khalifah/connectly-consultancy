import Link from "next/link";

import { ENQUIRY_TYPES } from "@/content/company";
import { emailConfig } from "@/lib/email/enquiry-emails";
import { countByStatus, listEnquiries, STATUSES } from "@/lib/enquiry/store";
import { getAiProvider } from "@/lib/ai/provider";
import { hasDatabase } from "@/lib/server/db";

export const metadata = { title: "Enquiries" };

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });
const typeLabel = (t: string) => {
  const s = ENQUIRY_TYPES.find((x) => x.value === t)?.label.replace(/^Request |^Discuss /, "") ?? t;
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const STATUS_STYLE: Record<string, string> = {
  new: "bg-accent-soft text-accent-ink",
  contacted: "bg-pine-soft text-pine",
  qualified: "bg-good-soft text-good",
  closed: "bg-mist text-muted",
  spam: "bg-bad-soft text-bad",
};

function Health() {
  const items = [
    { label: "Database", ok: hasDatabase(), off: "DATABASE_URL not set: enquiries are emailed but not stored." },
    { label: "Email (Resend)", ok: Boolean(emailConfig()), off: "RESEND_API_KEY, EMAIL_FROM or EMAIL_TO not set: no notifications or confirmations." },
    { label: "AI interpretation", ok: Boolean(getAiProvider()), off: "AI_PROVIDER is none: tools run on rules only (this is fine)." },
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {items.map((i) => (
        <li key={i.label} className="rounded-md border border-line bg-paper p-4 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${i.ok ? "bg-good" : "bg-warn"}`} />
            {i.label}: {i.ok ? "configured" : "not configured"}
          </span>
          {!i.ok && <span className="mt-1 block text-muted">{i.off}</span>}
        </li>
      ))}
    </ul>
  );
}

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const filter = { status: str("status"), type: str("type"), q: str("q")?.slice(0, 100), page: Number(str("page") ?? 1) || 1 };

  if (!hasDatabase())
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Enquiries</h1>
        <Health />
        <p className="max-w-2xl text-muted">Enquiries can only be listed here once a database is connected. Until then they are delivered by email. See the README for setup.</p>
      </div>
    );

  let data: Awaited<ReturnType<typeof listEnquiries>>;
  let counts: Record<string, number>;
  try {
    [data, counts] = await Promise.all([listEnquiries(filter), countByStatus()]);
  } catch (e) {
    console.error(e);
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Enquiries</h1>
        <p role="alert" className="rounded-md border border-bad/30 bg-bad-soft p-4">The database could not be reached. Check DATABASE_URL and that migrations have been applied (npm run db:migrate).</p>
      </div>
    );
  }
  const pages = Math.max(Math.ceil(data.total / 25), 1);
  const qs = (over: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ status: filter.status, type: filter.type, q: filter.q, ...over })) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return s ? `/admin?${s}` : "/admin";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-semibold">Enquiries</h1>
        <nav aria-label="Status" className="flex flex-wrap gap-2 text-sm">
          <Link href={qs({ status: undefined, page: undefined })} className={`rounded px-3 py-1.5 ${!filter.status ? "bg-brand text-white" : "bg-paper hover:bg-white"}`}>
            Active ({Object.entries(counts).filter(([k]) => k !== "spam").reduce((a, [, n]) => a + n, 0)})
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={qs({ status: s, page: undefined })} className={`rounded px-3 py-1.5 capitalize ${filter.status === s ? "bg-brand text-white" : "bg-paper hover:bg-white"}`}>
              {s} ({counts[s] ?? 0})
            </Link>
          ))}
        </nav>
      </div>
      <Health />
      <form className="flex flex-wrap items-end gap-3" action="/admin">
        {filter.status && <input type="hidden" name="status" value={filter.status} />}
        <label className="text-sm">
          <span className="block font-medium">Search</span>
          <input name="q" defaultValue={filter.q} placeholder="Name, email or company" className="field mt-1 w-64" />
        </label>
        <label className="text-sm">
          <span className="block font-medium">Type</span>
          <select name="type" defaultValue={filter.type ?? ""} className="field mt-1">
            <option value="">All types</option>
            {ENQUIRY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {typeLabel(t.value)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white">
          Filter
        </button>
      </form>

      {data.rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-paper p-10 text-center">
          <p className="font-semibold">No enquiries match.</p>
          <p className="mt-1 text-sm text-muted">New enquiries from the contact form and the tools will appear here.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-paper">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Received</th>
                <th scope="col" className="px-4 py-3 font-medium">Company</th>
                <th scope="col" className="px-4 py-3 font-medium">Contact</th>
                <th scope="col" className="px-4 py-3 font-medium">Type</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((e) => (
                <tr key={e.id} className="border-b border-line last:border-0 hover:bg-mist">
                  <td className="whitespace-nowrap px-4 py-3 text-muted">{fmt.format(e.created_at)}</td>
                  <td className="px-4 py-3 font-semibold">
                    <Link href={`/admin/enquiries/${e.id}`} className="hover:text-pine hover:underline">
                      {e.company}
                    </Link>
                    {e.tool_name && <span className="ml-2 rounded bg-pine-soft px-1.5 py-0.5 text-xs font-normal text-pine">report attached</span>}
                  </td>
                  <td className="px-4 py-3">
                    {e.name}
                    <span className="block text-muted">{e.email}</span>
                  </td>
                  <td className="px-4 py-3">{typeLabel(e.type)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs capitalize ${STATUS_STYLE[e.status]}`}>{e.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-3 text-sm">
          {filter.page > 1 && <Link href={qs({ page: filter.page - 1 })} className="text-pine hover:underline">Previous</Link>}
          <span className="text-muted">
            Page {filter.page} of {pages}
          </span>
          {filter.page < pages && <Link href={qs({ page: filter.page + 1 })} className="text-pine hover:underline">Next</Link>}
        </nav>
      )}
    </div>
  );
}
