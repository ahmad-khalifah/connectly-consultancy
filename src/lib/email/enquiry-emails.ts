import "server-only";

import { Resend } from "resend";

import { ENQUIRY_TYPES } from "@/content/company";
import type { EnquiryInput } from "@/lib/enquiry/schema";
import { SITE_URL } from "@/lib/site";

// Transactional email through Resend. Configure with:
//   RESEND_API_KEY   server-only key from resend.com (never NEXT_PUBLIC_)
//   EMAIL_FROM       e.g. "Connectly <hello@your-verified-domain>" (domain must be verified)
//   EMAIL_TO         comma-separated team addresses that receive new enquiries
//   EMAIL_REPLY_TO   optional reply-to for confirmations (defaults to the first EMAIL_TO)
// Without these, emails are skipped and enquiries are still stored if DATABASE_URL is set.

export interface EmailConfig {
  apiKey: string;
  from: string;
  to: string[];
  replyTo: string;
}

export function emailConfig(env: NodeJS.ProcessEnv = process.env): EmailConfig | null {
  const to = (env.EMAIL_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM || to.length === 0) return null;
  return { apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM, to, replyTo: env.EMAIL_REPLY_TO || to[0] };
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const typeLabel = (t: string) => ENQUIRY_TYPES.find((x) => x.value === t)?.label ?? t;

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f5f3ee;font-family:Inter,Segoe UI,Arial,sans-serif;color:#13221d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:8px">
<tr><td style="padding:24px 28px;border-bottom:4px solid #e8742c"><img src="${SITE_URL}/brand/connectly-horizontal.png" alt="Connectly" width="160" style="display:block;height:auto"></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

export function notificationEmail(e: EnquiryInput, id: string | null) {
  const rows: [string, string][] = [
    ["Type", typeLabel(e.type)],
    ["Name", e.name],
    ["Email", e.email],
    ["Company", e.company],
    ["Role", e.role],
    ["Phone", e.phone],
    ["Website", e.website],
  ];
  const table = rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#52605b;vertical-align:top">${k}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`)
    .join("");
  const link = id ? `<p><a href="${SITE_URL}/admin/enquiries/${id}" style="color:#0e3b2e">Open in the admin dashboard</a></p>` : `<p style="color:#8a4b00">Not stored: the database is not configured.</p>`;
  const tool = e.tool ? `<h3 style="margin:24px 0 8px">Attached ${e.tool.name === "opportunity-explorer" ? "Opportunity Explorer report" : "Readiness Assessment"}</h3><pre style="white-space:pre-wrap;font-size:13px;background:#f5f3ee;padding:12px;border-radius:6px">${escapeHtml(e.tool.summary)}</pre>` : "";
  const html = layout(
    `<h2 style="margin:0 0 16px">New enquiry: ${escapeHtml(typeLabel(e.type))}</h2><table role="presentation">${table}</table><h3 style="margin:24px 0 8px">Message</h3><p style="white-space:pre-wrap">${escapeHtml(e.message)}</p>${tool}${link}`,
  );
  const text = `New enquiry: ${typeLabel(e.type)}\n\n${rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nMessage:\n${e.message}\n${e.tool ? `\n---\n${e.tool.summary}\n` : ""}${id ? `\n${SITE_URL}/admin/enquiries/${id}` : ""}`;
  return { subject: `New enquiry from ${e.company}: ${typeLabel(e.type)}`.slice(0, 180), html, text };
}

// The confirmation deliberately does not repeat the visitor's message, so the form cannot be
// used to send arbitrary text to someone else's address.
export function confirmationEmail(e: EnquiryInput) {
  const first = e.name.split(/\s+/)[0];
  const html = layout(
    `<p>Dear ${escapeHtml(first)},</p><p>Thank you for contacting Connectly. We’ve received your enquiry (${escapeHtml(typeLabel(e.type).toLowerCase())}) and a member of our team will reply to this address.</p><p style="margin-top:24px">Connectly<br><span style="color:#52605b">Market access and intelligence for Northern Nigeria</span></p><p style="font-size:12px;color:#52605b">You received this because this address was entered on ${escapeHtml(SITE_URL.replace(/^https?:\/\//, ""))}. If that wasn’t you, you can ignore this email.</p>`,
  );
  const text = `Dear ${first},\n\nThank you for contacting Connectly. We’ve received your enquiry (${typeLabel(e.type).toLowerCase()}) and a member of our team will reply to this address.\n\nConnectly`;
  return { subject: "We’ve received your enquiry", html, text };
}

export interface Mailer {
  send(msg: { from: string; to: string[]; replyTo?: string; subject: string; html: string; text: string }): Promise<void>;
}

export function resendMailer(cfg: EmailConfig): Mailer {
  const resend = new Resend(cfg.apiKey);
  return {
    async send(msg) {
      const { error } = await resend.emails.send({ from: msg.from, to: msg.to, replyTo: msg.replyTo, subject: msg.subject, html: msg.html, text: msg.text });
      if (error) throw new Error(`resend: ${error.name}: ${error.message}`);
    },
  };
}

export async function sendEnquiryEmails(e: EnquiryInput, id: string | null, cfg: EmailConfig, mailer: Mailer = resendMailer(cfg)) {
  const n = notificationEmail(e, id);
  const c = confirmationEmail(e);
  const [notified, confirmed] = await Promise.allSettled([
    mailer.send({ from: cfg.from, to: cfg.to, replyTo: e.email, ...n }),
    mailer.send({ from: cfg.from, to: [e.email], replyTo: cfg.replyTo, ...c }),
  ]);
  if (notified.status === "rejected") console.error("enquiry notification failed", notified.reason);
  if (confirmed.status === "rejected") console.error("enquiry confirmation failed", confirmed.reason);
  return { notified: notified.status === "fulfilled", confirmed: confirmed.status === "fulfilled" };
}
