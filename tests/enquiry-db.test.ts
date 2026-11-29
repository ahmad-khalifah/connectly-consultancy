// Integration tests against a real Postgres. Set TEST_DATABASE_URL to a disposable database
// with migrations applied (npm run db:migrate). Skipped otherwise.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("enquiries in Postgres", () => {
  let pool: Pool;
  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.DATABASE_SSL = "disable";
    pool = new Pool({ connectionString: url });
    await pool.query("TRUNCATE enquiries, rate_limits CASCADE");
  });
  afterAll(async () => {
    await pool.end();
  });

  it("stores, lists, filters and updates enquiries with history", async () => {
    const { createEnquiry, listEnquiries, getEnquiry, updateEnquiry, countByStatus } = await import("@/lib/enquiry/store");
    const { enquirySchema } = await import("@/lib/enquiry/schema");
    const input = enquirySchema.parse({ type: "partnerships", name: "Musa", email: "musa@example.com", company: "Arewa Agro", message: "Looking for partners in Kano for our product.", consent: true });
    const id = await createEnquiry(input, { ipHash: "h", userAgent: "test" }, pool);
    expect((await listEnquiries({ q: "arewa" }, pool)).total).toBe(1);
    expect((await listEnquiries({ q: "%" }, pool)).total).toBe(0);
    expect((await listEnquiries({ type: "operations" }, pool)).total).toBe(0);
    expect(await updateEnquiry(id, { status: "contacted", notes: "Called" }, "admin@example.com", pool)).toBe(true);
    const got = await getEnquiry(id, pool);
    expect(got?.enquiry.status).toBe("contacted");
    expect(got?.events.map((e) => e.action)).toEqual(["received", "status", "notes updated"]);
    expect((await countByStatus(pool)).contacted).toBe(1);
    expect(await getEnquiry("not-a-uuid", pool)).toBeNull();
  });

  it("shares rate limits through the database", async () => {
    const { PostgresStore, rateLimit } = await import("@/lib/server/rate-limit");
    const store = new PostgresStore();
    const t = Date.now();
    expect((await rateLimit("pg-test", 2, 60, store, t)).ok).toBe(true);
    expect((await rateLimit("pg-test", 2, 60, store, t)).ok).toBe(true);
    expect((await rateLimit("pg-test", 2, 60, store, t)).ok).toBe(false);
    expect((await rateLimit("pg-test", 2, 60, store, t + 61_000)).ok).toBe(true);
  });

  it("accepts a valid enquiry through the API route and rejects bots", async () => {
    const { POST } = await import("@/app/api/enquiries/route");
    const { issueFormToken } = await import("@/lib/server/form-token");
    await pool.query("TRUNCATE rate_limits");
    const body = (over: object) =>
      new Request("http://localhost/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json", origin: "http://localhost", host: "localhost" },
        body: JSON.stringify({ type: "expansion", name: "Zainab", email: `z${Math.random()}@example.com`, company: "Kano Pay", message: "We plan to expand to Kano next year.", consent: true, formToken: issueFormToken(Date.now() - 10_000), ...over }),
      });
    const ok = await POST(body({}));
    expect(ok.status).toBe(201);
    const fast = await POST(body({ formToken: issueFormToken() }));
    expect(fast.status).toBe(400);
    const honeypot = await POST(body({ fax: "bot" }));
    expect(honeypot.status).toBe(200);
    const invalid = await POST(body({ email: "nope" }));
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).fields.email).toBeTruthy();
    const crossSite = await POST(new Request("http://localhost/api/enquiries", { method: "POST", headers: { origin: "https://evil.example", host: "localhost" }, body: "{}" }));
    expect(crossSite.status).toBe(403);
    const stored = await pool.query("SELECT count(*)::int AS n FROM enquiries WHERE company = 'Kano Pay'");
    expect(stored.rows[0].n).toBe(1);
    // Fifth request from the same address within the hour is the last allowed.
    const r5 = await POST(body({}));
    expect(r5.status).toBe(201);
    const r6 = await POST(body({}));
    expect(r6.status).toBe(429);
  });
});
