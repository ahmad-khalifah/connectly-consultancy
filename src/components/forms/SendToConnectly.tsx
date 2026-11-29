"use client";

import { useState } from "react";

import { buttonClass } from "@/components/ui/primitives";
import { useFormToken } from "@/hooks/useFormToken";

import { describedBy, Field } from "./fields";

/** Lets a visitor send a tool report to Connectly as an enquiry. */
export function SendToConnectly({
  tool,
  type,
  company,
  summary,
  defaultMessage,
}: {
  tool: "opportunity-explorer" | "readiness-assessment";
  type: string;
  company: string;
  summary: string;
  defaultMessage: string;
}) {
  const { token, refresh } = useFormToken();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type,
          name: fd.get("name"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          company,
          message: fd.get("message"),
          consent: fd.get("consent") === "on",
          tool: { name: tool, summary },
          fax: fd.get("fax"),
          formToken: token,
        }),
      });
      const data = (await res.json()) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "The enquiry could not be sent. Try again.");
        setState("idle");
        void refresh();
        return;
      }
      setState("sent");
    } catch {
      setFormError("The enquiry could not be sent. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="rounded-lg border border-good/30 bg-good-soft p-6">
        <h3 className="text-xl font-semibold">Report sent to Connectly</h3>
        <p className="mt-2">We’ve received your report and will reply by email. Check your inbox for a confirmation.</p>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-5 rounded-lg border border-line bg-paper p-6 print:hidden">
      <div>
        <h3 className="text-xl font-semibold">Send this report to Connectly</h3>
        <p className="mt-1 text-sm text-muted">We’ll review it and reply with a view on next steps. Your answers and this report are shared only if you send them.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="stc-name" label="Your name" required error={errors.name}>
          <input id="stc-name" name="name" className="field" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={describedBy("stc-name", undefined, errors.name)} />
        </Field>
        <Field id="stc-email" label="Work email" required error={errors.email}>
          <input id="stc-email" name="email" type="email" className="field" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={describedBy("stc-email", undefined, errors.email)} />
        </Field>
        <Field id="stc-phone" label="Phone" error={errors.phone}>
          <input id="stc-phone" name="phone" type="tel" className="field" autoComplete="tel" aria-invalid={!!errors.phone} />
        </Field>
      </div>
      <Field id="stc-message" label="Anything to add?" required error={errors.message}>
        <textarea id="stc-message" name="message" rows={3} className="field" defaultValue={defaultMessage} aria-invalid={!!errors.message} />
      </Field>
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty <input name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-1 accent-[var(--color-indigo)]" required />
        <span>
          I agree that Connectly may store these details and contact me about this enquiry, as described in the <a href="/privacy" className="text-indigo underline">privacy notice</a>.
        </span>
      </label>
      {errors.consent && <p className="text-sm font-medium text-bad">{errors.consent}</p>}
      {formError && (
        <p role="alert" className="text-sm font-medium text-bad">
          {formError}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className={buttonClass("primary")}>
        {state === "sending" ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
