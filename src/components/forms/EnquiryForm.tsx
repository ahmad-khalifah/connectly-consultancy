"use client";

import { useState } from "react";

import { buttonClass } from "@/components/ui/primitives";
import { ENQUIRY_TYPES } from "@/content/company";
import { useFormToken } from "@/hooks/useFormToken";

import { describedBy, Field } from "./fields";

export function EnquiryForm({ initialType }: { initialType?: string }) {
  const { token, refresh } = useFormToken();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    setState("sending");
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: get("type"),
          name: get("name"),
          email: get("email"),
          company: get("company"),
          role: get("role"),
          phone: get("phone"),
          website: get("website"),
          message: get("message"),
          consent: fd.get("consent") === "on",
          fax: get("fax"),
          formToken: token,
        }),
      });
      const data = (await res.json()) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Your enquiry could not be sent. Try again.");
        setState("idle");
        void refresh();
        return;
      }
      setState("sent");
    } catch {
      setFormError("Your enquiry could not be sent. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="rounded-lg border border-good/30 bg-good-soft p-8">
        <h2 className="text-2xl font-semibold">Enquiry sent</h2>
        <p className="mt-3 text-lg">Thank you. We’ve received your enquiry and will reply by email. A confirmation is on its way to your inbox.</p>
      </div>
    );

  const input = (id: string, label: string, opts: { required?: boolean; type?: string; autoComplete?: string; hint?: string } = {}) => (
    <Field id={id} label={label} required={opts.required} hint={opts.hint} error={errors[id]}>
      <input
        id={id}
        name={id}
        type={opts.type ?? "text"}
        autoComplete={opts.autoComplete}
        required={opts.required}
        className="field"
        aria-invalid={!!errors[id]}
        aria-describedby={describedBy(id, opts.hint, errors[id])}
      />
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Field id="type" label="What can we help with?" required error={errors.type}>
        <select id="type" name="type" className="field" defaultValue={initialType ?? ""} aria-invalid={!!errors.type} aria-describedby={describedBy("type", undefined, errors.type)}>
          <option value="" disabled>
            Choose one
          </option>
          {ENQUIRY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        {input("name", "Your name", { required: true, autoComplete: "name" })}
        {input("email", "Work email", { required: true, type: "email", autoComplete: "email" })}
        {input("company", "Company", { required: true, autoComplete: "organization" })}
        {input("role", "Your role", { autoComplete: "organization-title" })}
        {input("phone", "Phone", { type: "tel", autoComplete: "tel" })}
        {input("website", "Company website", { autoComplete: "url" })}
      </div>
      <Field id="message" label="Tell us about your plans" hint="Your product, the customers you want to reach and the states you’re considering." required error={errors.message}>
        <textarea id="message" name="message" rows={6} className="field" aria-invalid={!!errors.message} aria-describedby={describedBy("message", "hint", errors.message)} />
      </Field>
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty <input name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" className="mt-1.5 accent-[var(--color-brand)]" aria-describedby={errors.consent ? "consent-error" : undefined} />
          <span>
            I agree that Connectly may store these details and contact me about this enquiry, as described in the{" "}
            <a href="/privacy" className="text-pine underline">
              privacy notice
            </a>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="mt-1.5 text-sm font-medium text-bad" role="alert">
            {errors.consent}
          </p>
        )}
      </div>
      {formError && (
        <p role="alert" className="font-medium text-bad">
          {formError}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className={buttonClass("primary")}>
        {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
