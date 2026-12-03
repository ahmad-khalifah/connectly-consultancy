"use client";

import { useState } from "react";

import { describedBy, Field } from "@/components/forms/fields";
import { buttonClass } from "@/components/ui/primitives";
import { EARLY_ACCESS_INTERESTS } from "@/content/platform";
import { useFormToken } from "@/hooks/useFormToken";

/**
 * Early access sign-up for Connectly Intelligence. It posts to the enquiry API as an
 * "early-access" enquiry, so it uses the same validation, spam protection, storage and emails.
 */
export function EarlyAccessForm({ sectors }: { sectors: { value: string; label: string }[] }) {
  const { token, refresh } = useFormToken();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();
    const sector = sectors.find((s) => s.value === get("sector"))?.label ?? "Not given";
    const interests = fd
      .getAll("interests")
      .map((v) => EARLY_ACCESS_INTERESTS.find((i) => i.value === v)?.label)
      .filter(Boolean);
    const notes = get("notes");
    const message = [
      "Early access request for Connectly Intelligence.",
      `Sector: ${sector}.`,
      `Interested in: ${interests.length ? interests.join("; ") : "not specified"}.`,
      notes ? `Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    setState("sending");
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "early-access",
          name: get("name"),
          email: get("email"),
          company: get("company"),
          role: get("role"),
          message,
          consent: fd.get("consent") === "on",
          fax: get("fax"),
          formToken: token,
        }),
      });
      const data = (await res.json()) as { error?: string; fields?: Record<string, string> };
      if (!res.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Your request could not be sent. Try again.");
        setState("idle");
        void refresh();
        return;
      }
      setState("sent");
    } catch {
      setFormError("Your request could not be sent. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="rounded-xl border border-line bg-canvas p-8 text-ink">
        <h3 className="text-2xl font-semibold">You’re on the early access list</h3>
        <p className="mt-3">We’ll email you as features open, starting with the sectors and states you told us about. A confirmation is on its way to your inbox.</p>
      </div>
    );

  const input = (id: string, label: string, opts: { required?: boolean; type?: string; autoComplete?: string } = {}) => (
    <Field id={`ea-${id}`} label={label} required={opts.required} error={errors[id]}>
      <input
        id={`ea-${id}`}
        name={id}
        type={opts.type ?? "text"}
        autoComplete={opts.autoComplete}
        required={opts.required}
        className="field"
        aria-invalid={!!errors[id]}
        aria-describedby={describedBy(`ea-${id}`, undefined, errors[id])}
      />
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6 rounded-xl border border-line bg-canvas p-6 text-ink sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        {input("name", "Your name", { required: true, autoComplete: "name" })}
        {input("email", "Work email", { required: true, type: "email", autoComplete: "email" })}
        {input("company", "Company", { required: true, autoComplete: "organization" })}
        {input("role", "Your role", { autoComplete: "organization-title" })}
      </div>
      <Field id="ea-sector" label="Your sector">
        <select id="ea-sector" name="sector" className="field" defaultValue="">
          <option value="">Choose one</option>
          {sectors.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="font-medium">
          What would you use first? <span className="font-normal text-muted">(optional)</span>
        </legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {EARLY_ACCESS_INTERESTS.map((i) => (
            <label key={i.value} className="flex items-start gap-3 rounded-md border border-line px-3 py-2.5 hover:border-brand">
              <input type="checkbox" name="interests" value={i.value} className="mt-1 accent-[var(--color-brand)]" />
              <span className="text-sm">{i.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="ea-notes" label="Anything else">
        <textarea id="ea-notes" name="notes" rows={3} className="field" placeholder="For example, the states or customers you want to reach." />
      </Field>
      <div className="hidden" aria-hidden>
        <label>
          Leave this empty <input name="fax" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="consent" className="mt-1.5 accent-[var(--color-brand)]" aria-describedby={errors.consent ? "ea-consent-error" : undefined} />
          <span className="text-sm">
            I agree that Connectly may store these details and email me about early access, as described in the{" "}
            <a href="/privacy" className="text-pine underline">
              privacy notice
            </a>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="ea-consent-error" className="mt-1.5 text-sm font-medium text-bad" role="alert">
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
        {state === "sending" ? "Sending…" : "Request early access"}
      </button>
    </form>
  );
}
