import "server-only";

import { db, hasDatabase } from "./db";

// Fixed-window rate limiter. Uses Postgres when DATABASE_URL is set, so limits hold across
// serverless instances; otherwise an in-memory store (fine for one server and for tests).

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimitStore {
  hit(key: string, windowSeconds: number, now: number): Promise<{ count: number; resetAt: number }>;
}

export class MemoryStore implements RateLimitStore {
  private buckets = new Map<string, { count: number; resetAt: number }>();
  async hit(key: string, windowSeconds: number, now: number) {
    const b = this.buckets.get(key);
    if (!b || b.resetAt <= now) {
      const fresh = { count: 1, resetAt: now + windowSeconds * 1000 };
      this.buckets.set(key, fresh);
      if (this.buckets.size > 10_000) {
        for (const [k, v] of this.buckets) if (v.resetAt <= now) this.buckets.delete(k);
      }
      return fresh;
    }
    b.count += 1;
    return b;
  }
}

export class PostgresStore implements RateLimitStore {
  async hit(key: string, windowSeconds: number, now: number) {
    const res = await db().query<{ count: number; reset_at: Date }>(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES ($1, 1, to_timestamp($2 / 1000.0))
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN rate_limits.reset_at <= to_timestamp($3 / 1000.0) THEN 1 ELSE rate_limits.count + 1 END,
         reset_at = CASE WHEN rate_limits.reset_at <= to_timestamp($3 / 1000.0) THEN to_timestamp($2 / 1000.0) ELSE rate_limits.reset_at END
       RETURNING count, reset_at`,
      [key, now + windowSeconds * 1000, now],
    );
    return { count: res.rows[0].count, resetAt: res.rows[0].reset_at.getTime() };
  }
}

const memory = new MemoryStore();

export function defaultStore(): RateLimitStore {
  return hasDatabase() ? new PostgresStore() : memory;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  store: RateLimitStore = defaultStore(),
  now = Date.now(),
): Promise<RateLimitResult> {
  try {
    const { count, resetAt } = await store.hit(key, windowSeconds, now);
    return { ok: count <= limit, remaining: Math.max(limit - count, 0), retryAfterSeconds: Math.max(Math.ceil((resetAt - now) / 1000), 1) };
  } catch (e) {
    // If the database is unavailable, fall back to memory rather than failing open entirely.
    console.error("rate limit store failed, using memory", e);
    const { count, resetAt } = await memory.hit(key, windowSeconds, now);
    return { ok: count <= limit, remaining: Math.max(limit - count, 0), retryAfterSeconds: Math.max(Math.ceil((resetAt - now) / 1000), 1) };
  }
}
