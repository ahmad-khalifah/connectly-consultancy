// Applies db/migrations/*.sql in order, once each, recording them in schema_migrations.
// Usage: DATABASE_URL=... npm run db:migrate            (core tables)
//        DATABASE_URL=... npm run db:migrate -- --with-postgis   (also db/optional)
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL first.");
  process.exit(1);
}
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const client = new pg.Client({ connectionString: url, ssl: local || process.env.DATABASE_SSL === "disable" ? undefined : { rejectUnauthorized: process.env.DATABASE_SSL !== "no-verify" } });

const dirs = ["db/migrations", ...(process.argv.includes("--with-postgis") ? ["db/optional"] : [])];

await client.connect();
try {
  await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
  const done = new Set((await client.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name));
  for (const dir of dirs) {
    for (const file of readdirSync(join(root, dir)).filter((f) => f.endsWith(".sql")).sort()) {
      const name = `${dir}/${file}`;
      if (done.has(name)) continue;
      const sql = readFileSync(join(root, dir, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
        await client.query("COMMIT");
        console.log(`applied ${name}`);
      } catch (e) {
        await client.query("ROLLBACK");
        throw new Error(`${name}: ${e.message}`);
      }
    }
  }
  console.log("database is up to date");
} finally {
  await client.end();
}
