"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonClass } from "@/components/ui/primitives";

const STATUSES = ["new", "contacted", "qualified", "closed", "spam"] as const;

export function EnquiryControls({ id, status, notes }: { id: string; status: string; notes: string }) {
  const router = useRouter();
  const [s, setS] = useState(status);
  const [n, setN] = useState(notes);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: s, notes: n }) });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) setMsg({ ok: false, text: data.error ?? "Could not save." });
      else {
        setMsg({ ok: true, text: "Saved." });
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, text: "Could not save. Check your connection." });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4 rounded-lg border border-line bg-paper p-6">
      <label className="block text-sm">
        <span className="font-semibold">Status</span>
        <select value={s} onChange={(e) => setS(e.target.value)} className="field mt-1 capitalize">
          {STATUSES.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="font-semibold">Internal notes</span>
        <textarea value={n} onChange={(e) => setN(e.target.value)} rows={6} className="field mt-1" />
      </label>
      <button type="button" onClick={save} disabled={busy} className={buttonClass("primary")}>
        {busy ? "Saving…" : "Save changes"}
      </button>
      {msg && (
        <p role="status" className={`text-sm ${msg.ok ? "text-good" : "text-bad"}`}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
