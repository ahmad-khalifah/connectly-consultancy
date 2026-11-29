import { z } from "zod";

import { authConfigured, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE, verifyPassword } from "@/lib/server/auth";
import { json, readJson, tooMany } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp, hashIp, sameOrigin } from "@/lib/server/request";

const schema = z.object({ email: z.string().trim().toLowerCase().max(254), password: z.string().max(200) });

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return json({ error: "Cross-site requests are not allowed." }, { status: 403 });
  if (!authConfigured()) return json({ error: "Admin sign-in is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and SESSION_SECRET." }, { status: 503 });

  const limit = await rateLimit(`login:${hashIp(clientIp(req.headers))}`, 10, 900);
  if (!limit.ok) return tooMany(limit.retryAfterSeconds);

  let body: unknown;
  try {
    body = await readJson(req, 2_000);
  } catch {
    return json({ error: "The request could not be read." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ error: "Enter your email and password." }, { status: 400 });

  const accountLimit = await rateLimit(`login-account:${parsed.data.email}`, 5, 900);
  if (!accountLimit.ok) return tooMany(accountLimit.retryAfterSeconds);

  const emailOk = parsed.data.email === process.env.ADMIN_EMAIL!.toLowerCase();
  // Always run the hash check so timing does not reveal whether the email matched.
  const passOk = verifyPassword(parsed.data.password, process.env.ADMIN_PASSWORD_HASH!);
  if (!emailOk || !passOk) return json({ error: "Email or password is incorrect." }, { status: 401 });

  const res = json({ ok: true });
  res.headers.append(
    "set-cookie",
    `${SESSION_COOKIE}=${createSessionToken(parsed.data.email, process.env.SESSION_SECRET!)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MAX_AGE}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`,
  );
  return res;
}
