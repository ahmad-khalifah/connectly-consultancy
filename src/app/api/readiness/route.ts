import { buildReadinessResult } from "@/lib/readiness/engine";
import { readinessSchema } from "@/lib/readiness/schema";
import { json, readJson, tooMany, validationError } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, hashIp, sameOrigin } from "@/lib/server/request";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  const limit = await rateLimit(`readiness:${hashIp(clientIp(req.headers))}`, 30, 3600);
  if (!limit.ok) return tooMany(limit.retryAfterSeconds);
  let body: unknown;
  try {
    body = await readJson(req);
  } catch {
    return json({ error: "The request could not be read." }, { status: 400 });
  }
  const parsed = readinessSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  return json({ result: buildReadinessResult(parsed.data) });
}
