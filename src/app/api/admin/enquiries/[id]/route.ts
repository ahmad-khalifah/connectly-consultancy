import { z } from "zod";

import { STATUSES, updateEnquiry } from "@/lib/enquiry/store";
import { currentAdmin } from "@/lib/server/auth";
import { hasDatabase } from "@/lib/server/db";
import { json, readJson } from "@/lib/server/http";
import { sameOrigin } from "@/lib/server/request";

const schema = z.object({ status: z.enum(STATUSES).optional(), notes: z.string().max(10_000).optional() });

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/enquiries/[id]">) {
  if (!sameOrigin(req.headers)) return json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  const admin = await currentAdmin();
  if (!admin) return json({ error: "Sign in again." }, { status: 401 });
  if (!hasDatabase()) return json({ error: "The database is not configured." }, { status: 503 });
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await readJson(req, 12_000);
  } catch {
    return json({ error: "The request could not be read." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid change." }, { status: 400 });
  const ok = await updateEnquiry(id, parsed.data, admin.email);
  return ok ? json({ ok: true }) : json({ error: "Enquiry not found." }, { status: 404 });
}
