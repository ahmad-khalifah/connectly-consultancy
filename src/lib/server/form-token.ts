import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

// Spam protection: a form must fetch a signed, time-stamped token before submitting. Bots that
// post directly, or submit within a few seconds of loading the form, are rejected. A hidden
// honeypot field (checked in the enquiry route) catches simple form-filling bots.

const MIN_AGE_MS = 3_000;
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

function secret() {
  return process.env.SESSION_SECRET || "development-only-secret";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(`form:${payload}`).digest("base64url");
}

export function issueFormToken(now = Date.now()): string {
  const payload = String(now);
  return `${payload}.${sign(payload)}`;
}

export type TokenCheck = "ok" | "missing" | "invalid" | "too-fast" | "expired";

export function checkFormToken(token: unknown, now = Date.now()): TokenCheck {
  if (typeof token !== "string" || !token) return "missing";
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !/^\d+$/.test(payload)) return "invalid";
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return "invalid";
  const age = now - Number(payload);
  if (age < MIN_AGE_MS) return "too-fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
