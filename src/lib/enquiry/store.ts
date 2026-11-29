import "server-only";

import type { Pool } from "pg";

import { db } from "@/lib/server/db";

import type { EnquiryInput } from "./schema";

export const STATUSES = ["new", "contacted", "qualified", "closed", "spam"] as const;
export type EnquiryStatus = (typeof STATUSES)[number];

export interface Enquiry {
  id: string;
  created_at: Date;
  updated_at: Date;
  type: string;
  status: EnquiryStatus;
  name: string;
  email: string;
  company: string;
  role: string;
  phone: string;
  website: string;
  message: string;
  tool_name: string | null;
  tool_summary: string | null;
  notes: string;
  notified_at: Date | null;
  confirmed_at: Date | null;
}

export interface EnquiryEvent {
  id: number;
  at: Date;
  actor: string;
  action: string;
  detail: string;
}

export async function createEnquiry(input: EnquiryInput, meta: { ipHash: string; userAgent: string }, pool: Pool = db()): Promise<string> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query<{ id: string }>(
      `INSERT INTO enquiries (type, name, email, company, role, phone, website, message, tool_name, tool_summary, ip_hash, user_agent)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`,
      [input.type, input.name, input.email, input.company, input.role, input.phone, input.website, input.message, input.tool?.name ?? null, input.tool?.summary ?? null, meta.ipHash, meta.userAgent.slice(0, 300)],
    );
    const id = res.rows[0].id;
    await client.query("INSERT INTO enquiry_events (enquiry_id, actor, action) VALUES ($1, 'website', 'received')", [id]);
    await client.query("COMMIT");
    return id;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

export async function markEmailed(id: string, kind: "notified" | "confirmed", pool: Pool = db()) {
  const col = kind === "notified" ? "notified_at" : "confirmed_at";
  await pool.query(`UPDATE enquiries SET ${col} = now() WHERE id = $1`, [id]);
}

export interface ListFilter {
  status?: string;
  type?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export async function listEnquiries(f: ListFilter, pool: Pool = db()): Promise<{ rows: Enquiry[]; total: number }> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (f.status && (STATUSES as readonly string[]).includes(f.status)) {
    params.push(f.status);
    where.push(`status = $${params.length}`);
  } else {
    where.push("status <> 'spam'");
  }
  if (f.type) {
    params.push(f.type);
    where.push(`type = $${params.length}`);
  }
  if (f.q) {
    params.push(`%${f.q.replace(/[%_\\]/g, (m) => `\\${m}`)}%`);
    where.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length} OR company ILIKE $${params.length})`);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const size = Math.min(Math.max(f.pageSize ?? 25, 1), 100);
  const page = Math.max(f.page ?? 1, 1);
  const total = Number((await pool.query<{ n: string }>(`SELECT count(*) AS n FROM enquiries ${clause}`, params)).rows[0].n);
  const rows = (
    await pool.query<Enquiry>(`SELECT * FROM enquiries ${clause} ORDER BY created_at DESC LIMIT ${size} OFFSET ${(page - 1) * size}`, params)
  ).rows;
  return { rows, total };
}

export async function countByStatus(pool: Pool = db()): Promise<Record<string, number>> {
  const res = await pool.query<{ status: string; n: string }>("SELECT status, count(*) AS n FROM enquiries GROUP BY status");
  return Object.fromEntries(res.rows.map((r) => [r.status, Number(r.n)]));
}

export async function getEnquiry(id: string, pool: Pool = db()): Promise<{ enquiry: Enquiry; events: EnquiryEvent[] } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const e = await pool.query<Enquiry>("SELECT * FROM enquiries WHERE id = $1", [id]);
  if (!e.rows[0]) return null;
  const ev = await pool.query<EnquiryEvent>("SELECT id, at, actor, action, detail FROM enquiry_events WHERE enquiry_id = $1 ORDER BY at", [id]);
  return { enquiry: e.rows[0], events: ev.rows };
}

export async function updateEnquiry(id: string, change: { status?: EnquiryStatus; notes?: string }, actor: string, pool: Pool = db()): Promise<boolean> {
  const current = await getEnquiry(id, pool);
  if (!current) return false;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (change.status && change.status !== current.enquiry.status) {
      await client.query("UPDATE enquiries SET status = $2, updated_at = now() WHERE id = $1", [id, change.status]);
      await client.query("INSERT INTO enquiry_events (enquiry_id, actor, action, detail) VALUES ($1,$2,'status',$3)", [id, actor, `${current.enquiry.status} → ${change.status}`]);
    }
    if (change.notes !== undefined && change.notes !== current.enquiry.notes) {
      await client.query("UPDATE enquiries SET notes = $2, updated_at = now() WHERE id = $1", [id, change.notes]);
      await client.query("INSERT INTO enquiry_events (enquiry_id, actor, action) VALUES ($1,$2,'notes updated')", [id, actor]);
    }
    await client.query("COMMIT");
    return true;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

/** Remove expired rate-limit rows. Called opportunistically. */
export async function pruneRateLimits(pool: Pool = db()) {
  await pool.query("DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'");
}
