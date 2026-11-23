"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { blankApp, store } from "@/lib/store";
import type { AppItem, AppPatch, AppStatus, NewApp } from "@/lib/types";

const STATUS_TTL_MS = 5 * 60 * 1000;

export function useApps(enabled = true) {
  const [apps, setApps] = useState<AppItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const appsRef = useRef(apps);
  appsRef.current = apps;

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : String(e));

  const refreshStatus = useCallback(async (only?: AppItem[], force = false) => {
    const now = Date.now();
    const targets = (only ?? appsRef.current).filter(
      (a) => force || !a.status_checked_at || now - Date.parse(a.status_checked_at) > STATUS_TTL_MS,
    );
    if (!targets.length) return;
    setChecking(true);
    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ urls: targets.map((a) => a.url) }),
      });
      const { results } = (await res.json()) as { results: Record<string, { status: AppStatus }> };
      const checkedAt = new Date().toISOString();
      const patches = targets
        .filter((a) => results[a.url])
        .map((a) => ({ id: a.id, patch: { status: results[a.url].status, status_checked_at: checkedAt } }));
      setApps((prev) => prev.map((a) => {
        const p = patches.find((x) => x.id === a.id);
        return p ? { ...a, ...p.patch } : a;
      }));
      await Promise.all(patches.map((p) => store.update(p.id, p.patch)));
    } catch {
      /* status is best-effort */
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    store
      .list()
      .then((list) => {
        if (!alive) return;
        setApps(list);
        setLoading(false);
        refreshStatus(list);
      })
      .catch((e) => {
        fail(e);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [enabled, refreshStatus]);

  const add = useCallback(async (app: NewApp) => {
    const position = appsRef.current.reduce((m, a) => Math.max(m, a.position), -1) + 1;
    const temp = blankApp(app, position, `temp-${crypto.randomUUID()}`);
    setApps((prev) => [...prev, temp]);
    try {
      const saved = await store.create(app, position);
      setApps((prev) => prev.map((a) => (a.id === temp.id ? saved : a)));
      refreshStatus([saved], true);
      return saved;
    } catch (e) {
      setApps((prev) => prev.filter((a) => a.id !== temp.id));
      fail(e);
      return null;
    }
  }, [refreshStatus]);

  const update = useCallback(async (id: string, patch: AppPatch) => {
    const before = appsRef.current.find((a) => a.id === id);
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    try {
      await store.update(id, patch);
      if (before && patch.url && patch.url !== before.url) refreshStatus([{ ...before, ...patch }], true);
    } catch (e) {
      if (before) setApps((prev) => prev.map((a) => (a.id === id ? before : a)));
      fail(e);
    }
  }, [refreshStatus]);

  const remove = useCallback(async (id: string) => {
    const removed = appsRef.current.find((a) => a.id === id);
    setApps((prev) => prev.filter((a) => a.id !== id));
    try {
      await store.remove(id);
    } catch (e) {
      if (removed) setApps((prev) => [...prev, removed].sort((a, b) => a.position - b.position));
      fail(e);
    }
    return removed ?? null;
  }, []);

  const restore = useCallback(async (items: AppItem[]) => {
    setApps((prev) => {
      const ids = new Set(items.map((i) => i.id));
      return [...prev.filter((a) => !ids.has(a.id)), ...items].sort((a, b) => a.position - b.position);
    });
    try {
      await store.restore(items);
    } catch (e) {
      fail(e);
    }
  }, []);

  const reorder = useCallback(async (orderedIds: string[]) => {
    const order = orderedIds.map((id, position) => ({ id, position }));
    const pos = new Map(order.map((o) => [o.id, o.position]));
    setApps((prev) =>
      prev.map((a) => (pos.has(a.id) ? { ...a, position: pos.get(a.id)! } : a)).sort((a, b) => a.position - b.position),
    );
    try {
      await store.reorder(order);
    } catch (e) {
      fail(e);
    }
  }, []);

  const open = useCallback((app: AppItem) => {
    window.open(app.url, "_blank", "noopener,noreferrer");
    update(app.id, { open_count: app.open_count + 1, last_opened_at: new Date().toISOString() });
  }, [update]);

  return { apps, loading, error, clearError: () => setError(null), checking, add, update, remove, restore, reorder, open, refreshStatus };
}

export type AppsApi = ReturnType<typeof useApps>;
