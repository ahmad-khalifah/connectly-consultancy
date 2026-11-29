import { interpretProduct } from "@/lib/ai/provider";
import { buildExplorerReport } from "@/lib/explorer/engine";
import { explorerInputSchema } from "@/lib/explorer/schema";
import { json, readJson, tooMany, validationError } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, hashIp, sameOrigin } from "@/lib/server/request";

// Generates a preliminary report. Answers are not stored unless the visitor later chooses to
// send the report to Connectly through /api/enquiries.
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  const limit = await rateLimit(`explorer:${hashIp(clientIp(req.headers))}`, 20, 3600);
  if (!limit.ok) return tooMany(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await readJson(req);
  } catch {
    return json({ error: "The request could not be read." }, { status: 400 });
  }
  const parsed = explorerInputSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const ai = await interpretProduct(parsed.data);
  return json({ report: buildExplorerReport(parsed.data, ai) });
}
