"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Keeps every open page current without a manual reload: polls /api/live every few seconds while
 * the tab is visible and refreshes server data when anyone has saved something (e.g. a task was
 * assigned to you). Checks at once when the tab comes back, and refreshes at least once a minute
 * for changes made by background jobs. router.refresh() keeps open drawers, filters and typing.
 */
export function LiveRefresh({ every = 5000, fallback = 60000 }: { every?: number; fallback?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last: string | null = null;
    let lastRefresh = Date.now();
    let busy = false, stopped = false;
    const check = async () => {
      if (stopped || busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const r = await fetch("/api/live", { cache: "no-store" });
        if (r.status === 401) { stopped = true; return; }
        if (!r.ok) return;
        const { v } = (await r.json()) as { v: string };
        const changed = last !== null && v !== last;
        last = v;
        if (changed || Date.now() - lastRefresh > fallback) { lastRefresh = Date.now(); router.refresh(); }
      } catch { /* offline: try again next tick */ } finally { busy = false; }
    };
    void check();
    const timer = setInterval(check, every);
    const onShow = () => { if (document.visibilityState === "visible") void check(); };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    window.addEventListener("online", onShow);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
      window.removeEventListener("online", onShow);
    };
  }, [router, every, fallback]);
  return null;
}
