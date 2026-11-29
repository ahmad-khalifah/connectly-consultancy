import "server-only";

import { Pool } from "pg";

// One pool per server process. DATABASE_URL is optional: without it, enquiries are delivered
// by email only and the admin dashboard explains that storage is not configured.

const globalForPg = globalThis as unknown as { __connectlyPool?: Pool };

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function db(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!globalForPg.__connectlyPool) {
    const url = process.env.DATABASE_URL;
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    globalForPg.__connectlyPool = new Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX || 5),
      ssl: local || process.env.DATABASE_SSL === "disable" ? undefined : { rejectUnauthorized: process.env.DATABASE_SSL !== "no-verify" },
      idleTimeoutMillis: 10_000,
    });
  }
  return globalForPg.__connectlyPool;
}
