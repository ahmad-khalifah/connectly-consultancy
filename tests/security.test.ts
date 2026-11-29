import { scryptSync, randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { confirmationEmail, emailConfig, escapeHtml, notificationEmail } from "@/lib/email/enquiry-emails";
import { enquirySchema } from "@/lib/enquiry/schema";
import { createSessionToken, readSessionToken, verifyPassword } from "@/lib/server/auth";
import { checkFormToken, issueFormToken } from "@/lib/server/form-token";
import { MemoryStore, rateLimit } from "@/lib/server/rate-limit";
import { clientIp, hashIp, sameOrigin } from "@/lib/server/request";

const SECRET = "x".repeat(40);

describe("form token", () => {
  it("accepts a token after a few seconds and rejects tampering, speed and age", () => {
    const t0 = 1_000_000;
    const tok = issueFormToken(t0);
    expect(checkFormToken(tok, t0 + 5_000)).toBe("ok");
    expect(checkFormToken(tok, t0 + 500)).toBe("too-fast");
    expect(checkFormToken(tok, t0 + 7 * 3600_000)).toBe("expired");
    expect(checkFormToken(tok.replace(/.$/, (c) => (c === "A" ? "B" : "A")), t0 + 5_000)).toBe("invalid");
    expect(checkFormToken("", t0)).toBe("missing");
    expect(checkFormToken(`${t0 - 10_000}.forged`, t0)).toBe("invalid");
  });
});

describe("admin authentication", () => {
  const salt = randomBytes(16);
  const hash = `scrypt:16384:8:1:${salt.toString("base64url")}:${scryptSync("correct horse battery", salt, 64, { N: 16384, r: 8, p: 1 }).toString("base64url")}`;
  it("verifies scrypt passwords", () => {
    expect(verifyPassword("correct horse battery", hash)).toBe(true);
    expect(verifyPassword("wrong", hash)).toBe(false);
    expect(verifyPassword("x", "plaintext")).toBe(false);
  });
  it("issues signed, expiring session tokens", () => {
    const now = 5_000_000;
    const tok = createSessionToken("admin@example.com", SECRET, now);
    expect(readSessionToken(tok, SECRET, now + 1000)?.email).toBe("admin@example.com");
    expect(readSessionToken(tok, SECRET, now + 9 * 3600_000)).toBeNull();
    expect(readSessionToken(tok, "y".repeat(40), now)).toBeNull();
    const [payload] = tok.split(".");
    const forged = Buffer.from(JSON.stringify({ e: "evil@example.com", x: now + 1e9 })).toString("base64url");
    expect(readSessionToken(`${forged}.${tok.split(".")[1]}`, SECRET, now)).toBeNull();
    expect(payload).toBeTruthy();
  });
});

describe("rate limiting", () => {
  it("allows up to the limit in a window, then blocks until reset", async () => {
    const store = new MemoryStore();
    const t = 10_000;
    for (let i = 0; i < 3; i++) expect((await rateLimit("k", 3, 60, store, t)).ok).toBe(true);
    const blocked = await rateLimit("k", 3, 60, store, t + 1000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(59);
    expect((await rateLimit("k", 3, 60, store, t + 61_000)).ok).toBe(true);
    expect((await rateLimit("other", 3, 60, store, t)).ok).toBe(true);
  });
});

describe("request helpers", () => {
  it("only trusts forwarded addresses when proxy hops are configured", () => {
    const h = new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" });
    expect(clientIp(h, 0)).toBe("unknown");
    expect(clientIp(h, 1)).toBe("1.2.3.4");
    expect(hashIp("1.2.3.4")).not.toContain("1.2.3.4");
  });
  it("rejects cross-site origins", () => {
    expect(sameOrigin(new Headers({ origin: "https://evil.example", host: "connectly.example" }), "https://connectly.example")).toBe(false);
    expect(sameOrigin(new Headers({ origin: "https://connectly.example", host: "connectly.example" }))).toBe(true);
  });
});

describe("enquiry validation and email", () => {
  const valid = { type: "market-research", name: "Amina", email: "AMINA@Example.com ", company: "Acme", message: "We would like research on Kano and Kaduna markets.", consent: true };
  it("normalises email and requires consent", () => {
    expect(enquirySchema.parse(valid).email).toBe("amina@example.com");
    expect(enquirySchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, type: "other" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
  });
  it("escapes visitor input in emails", () => {
    const e = enquirySchema.parse({ ...valid, company: "<script>alert(1)</script>", message: "Hello <b>there</b>, a long enough message." });
    const n = notificationEmail(e, null);
    expect(n.html).not.toContain("<script>");
    expect(n.html).toContain("&lt;script&gt;");
    expect(escapeHtml(`"'&`)).toBe("&quot;&#39;&amp;");
  });
  it("does not echo the visitor's message in the confirmation", () => {
    const e = enquirySchema.parse({ ...valid, message: "Buy cheap watches at spam.example now please" });
    const c = confirmationEmail(e);
    expect(c.html).not.toContain("spam.example");
    expect(c.text).not.toContain("spam.example");
  });
  it("needs a key, sender and recipient before sending", () => {
    expect(emailConfig({ RESEND_API_KEY: "re_x", EMAIL_FROM: "a@b.c" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(emailConfig({ RESEND_API_KEY: "re_x", EMAIL_FROM: "a@b.c", EMAIL_TO: "x@y.z, w@y.z" } as unknown as NodeJS.ProcessEnv)?.to).toEqual(["x@y.z", "w@y.z"]);
  });
});

describe("enquiry email delivery", () => {
  it("sends a team notification with reply-to the visitor, and a confirmation to the visitor", async () => {
    const { sendEnquiryEmails } = await import("@/lib/email/enquiry-emails");
    const sent: { to: string[]; replyTo?: string; subject: string }[] = [];
    const e = enquirySchema.parse({ type: "operations", name: "Ibrahim Musa", email: "ib@example.com", company: "Kaduna Logistics", message: "We need operational support for a launch in Kaduna.", consent: true });
    const res = await sendEnquiryEmails(e, "00000000-0000-0000-0000-000000000000", { apiKey: "x", from: "Connectly <hi@mail.example>", to: ["team@example.com"], replyTo: "team@example.com" }, { send: async (m) => void sent.push(m) });
    expect(res).toEqual({ notified: true, confirmed: true });
    expect(sent.find((m) => m.to[0] === "team@example.com")?.replyTo).toBe("ib@example.com");
    expect(sent.find((m) => m.to[0] === "ib@example.com")?.replyTo).toBe("team@example.com");
  });
  it("reports a failed send without throwing", async () => {
    const { sendEnquiryEmails } = await import("@/lib/email/enquiry-emails");
    const e = enquirySchema.parse({ type: "operations", name: "Ibrahim", email: "ib@example.com", company: "Kaduna Co", message: "We need operational support for a launch.", consent: true });
    const res = await sendEnquiryEmails(e, null, { apiKey: "x", from: "a@b.c", to: ["t@e.c"], replyTo: "t@e.c" }, { send: async () => { throw new Error("down"); } });
    expect(res).toEqual({ notified: false, confirmed: false });
  });
});
