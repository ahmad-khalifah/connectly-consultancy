import "server-only";

import { createHmac } from "node:crypto";

/**
 * Client address for rate limiting. Only trusts X-Forwarded-For when TRUSTED_PROXY_HOPS is set
 * (e.g. 1 behind Vercel or Cloudflare), reading the address that many hops from the right.
 */
export function clientIp(headers: Headers, hops = Number(process.env.TRUSTED_PROXY_HOPS || 0)): string {
  if (hops > 0) {
    const xff = headers.get("x-forwarded-for");
    if (xff) {
      const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
      const ip = parts[Math.max(parts.length - hops, 0)];
      if (ip) return ip;
    }
    const real = headers.get("x-real-ip") || headers.get("cf-connecting-ip");
    if (real) return real.trim();
  }
  return "unknown";
}

/** One-way hash so raw addresses are never stored. */
export function hashIp(ip: string): string {
  const secret = process.env.SESSION_SECRET || "development-only-secret";
  return createHmac("sha256", secret).update(`ip:${ip}`).digest("hex").slice(0, 32);
}

/** Reject cross-site form posts: the Origin must match this site when present. */
export function sameOrigin(headers: Headers, siteUrl = process.env.NEXT_PUBLIC_SITE_URL): boolean {
  const origin = headers.get("origin");
  if (!origin) return true; // non-browser clients; other checks still apply
  const host = headers.get("x-forwarded-host") || headers.get("host");
  try {
    const o = new URL(origin);
    if (host && o.host === host) return true;
    if (siteUrl && o.origin === new URL(siteUrl).origin) return true;
  } catch {
    return false;
  }
  return false;
}
