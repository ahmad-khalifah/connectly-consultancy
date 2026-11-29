import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Single-administrator sign-in for the enquiry dashboard, configured by environment:
//   ADMIN_EMAIL           the administrator's email
//   ADMIN_PASSWORD_HASH   from `npm run admin:hash -- 'password'` (scrypt)
//   SESSION_SECRET        32+ random characters; signs the session cookie
// More users (and roles) can be added later with a users table; this keeps the first
// version free of a third-party auth service.

export const SESSION_COOKIE = "cx_admin";
const SESSION_HOURS = 8;

export function authConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.ADMIN_EMAIL && env.ADMIN_PASSWORD_HASH && env.SESSION_SECRET && env.SESSION_SECRET.length >= 32);
}

export function verifyPassword(password: string, stored: string): boolean {
  // Format: scrypt:N:r:p:salt:hash (colons, because "$" is expanded by .env loaders).
  const parts = stored.split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, N, r, p, salt, hash] = parts;
  const expected = Buffer.from(hash, "base64url");
  const actual = scryptSync(password, Buffer.from(salt, "base64url"), expected.length, { N: Number(N), r: Number(r), p: Number(p) });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(`session:${payload}`).digest("base64url");
}

export function createSessionToken(email: string, secret: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ e: email, x: now + SESSION_HOURS * 3600_000 })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function readSessionToken(token: string | undefined, secret: string, now = Date.now()): { email: string } | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { e: string; x: number };
    if (typeof data.x !== "number" || data.x < now) return null;
    return { email: data.e };
  } catch {
    return null;
  }
}

export const SESSION_MAX_AGE = SESSION_HOURS * 3600;

export async function currentAdmin(): Promise<{ email: string } | null> {
  if (!authConfigured()) return null;
  const jar = await cookies();
  const s = readSessionToken(jar.get(SESSION_COOKIE)?.value, process.env.SESSION_SECRET!);
  if (!s || s.email.toLowerCase() !== process.env.ADMIN_EMAIL!.toLowerCase()) return null;
  return s;
}

export async function requireAdmin(): Promise<{ email: string }> {
  const a = await currentAdmin();
  if (!a) redirect("/admin/login");
  return a;
}
