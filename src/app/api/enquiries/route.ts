import { emailConfig, sendEnquiryEmails } from "@/lib/email/enquiry-emails";
import { enquirySchema } from "@/lib/enquiry/schema";
import { createEnquiry, markEmailed, pruneRateLimits } from "@/lib/enquiry/store";
import { hasDatabase } from "@/lib/server/db";
import { checkFormToken } from "@/lib/server/form-token";
import { json, readJson, tooMany, validationError } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, hashIp, sameOrigin } from "@/lib/server/request";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return json({ error: "Cross-site requests are not allowed." }, { status: 403 });

  const ipHash = hashIp(clientIp(req.headers));
  const limit = await rateLimit(`enquiry:${ipHash}`, 5, 3600);
  if (!limit.ok) return tooMany(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await readJson(req, 40_000);
  } catch {
    return json({ error: "The enquiry could not be read." }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  const input = parsed.data;

  // Honeypot filled: answer as if accepted so bots learn nothing, but store and send nothing.
  if (input.fax) return json({ ok: true });
  const token = checkFormToken(input.formToken);
  if (token === "too-fast") return json({ error: "That was quicker than we expected. Wait a few seconds and send again." }, { status: 400 });
  if (token !== "ok") return json({ error: "This form has expired. Reload the page and send again." }, { status: 400 });

  // Per-address limit too, so one inbox cannot be flooded from many connections.
  const perEmail = await rateLimit(`enquiry-email:${input.email}`, 3, 3600);
  if (!perEmail.ok) return tooMany(perEmail.retryAfterSeconds);

  const cfg = emailConfig();
  if (!hasDatabase() && !cfg) {
    console.error("enquiry received but neither DATABASE_URL nor email is configured");
    return json({ error: "Our enquiry service is not available right now. Please try again later." }, { status: 503 });
  }

  let id: string | null = null;
  if (hasDatabase()) {
    try {
      id = await createEnquiry(input, { ipHash, userAgent: req.headers.get("user-agent") ?? "" });
      if (Math.random() < 0.05) void pruneRateLimits().catch(() => {});
    } catch (e) {
      console.error("storing enquiry failed", e);
    }
  }

  let notified = false;
  if (cfg) {
    const res = await sendEnquiryEmails(input, id, cfg);
    notified = res.notified;
    if (id) {
      if (res.notified) await markEmailed(id, "notified").catch(() => {});
      if (res.confirmed) await markEmailed(id, "confirmed").catch(() => {});
    }
  }

  if (!id && !notified) return json({ error: "Your enquiry could not be delivered. Please try again shortly." }, { status: 502 });
  return json({ ok: true }, { status: 201 });
}
