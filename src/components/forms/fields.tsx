"use client";

import type { ReactNode } from "react";

export function Field({ id, label, hint, error, required, children }: { id: string; label: string; hint?: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block font-medium text-ink">
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-bad" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, hint?: string, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

export function ChoiceGroup({
  name,
  legend,
  hint,
  options,
  value,
  onChange,
  error,
  multiple = true,
  required,
  columns = 2,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: readonly { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
  multiple?: boolean;
  required?: boolean;
  columns?: 1 | 2 | 3;
}) {
  const cols = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3" }[columns];
  return (
    <fieldset aria-describedby={describedBy(name, hint, error)}>
      <legend className="font-medium text-ink">
        {legend}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </legend>
      {hint && (
        <p id={`${name}-hint`} className="mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className={`mt-3 grid gap-2 ${cols}`}>
        {options.map((o) => {
          const checked = value.includes(o.value);
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2.5 text-[0.9375rem] transition-colors ${checked ? "border-indigo bg-indigo-soft" : "border-line hover:border-ink/30"}`}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={o.value}
                checked={checked}
                onChange={(e) => {
                  if (!multiple) onChange([o.value]);
                  else onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value));
                }}
                className="mt-1 accent-[var(--color-indigo)]"
              />
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-bad" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
