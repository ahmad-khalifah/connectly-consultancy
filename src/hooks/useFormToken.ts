"use client";

import { useCallback, useEffect, useState } from "react";

/** Fetches the anti-spam token when a form mounts; refresh() gets a new one after an error. */
export function useFormToken() {
  const [token, setToken] = useState<string>("");
  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/form-token", { cache: "no-store" });
      const data = (await res.json()) as { token?: string };
      setToken(data.token ?? "");
    } catch {
      setToken("");
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);
  return { token, refresh };
}
