"use client";

import { DndContext, PointerSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { AnimatePresence, motion } from "framer-motion";
import { Cloud, Download, HardDrive, KeyRound, LogOut, Moon, MoreVertical, Plus, RefreshCw, Search, Sun, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppCard } from "./AppCard";
import { AppDialog } from "./AppDialog";
import { AppIcon } from "./AppIcon";
import { Background } from "./Background";
import { CommandPalette } from "./CommandPalette";
import { Dock } from "./Dock";
import { EmptyState } from "./EmptyState";
import { FilterBar } from "./FilterBar";
import { PasswordDialog } from "./PasswordDialog";
import { StatsStrip } from "./StatsStrip";
import { useToast } from "./Toaster";
import { useApps } from "@/hooks/useApps";
import { useTheme } from "@/hooks/useTheme";
import { timeAgo } from "@/lib/format";
import { storeMode } from "@/lib/store";
import type { AppItem, NewApp } from "@/lib/types";

const ALL = "All";
const FAVS = "★ Favorites";

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function Dashboard({ onSignOut }: { onSignOut?: () => void }) {
  const api = useApps();
  const { apps, loading } = api;
  const { theme, toggle: toggleTheme } = useTheme();
  const toast = useToast();

  const [category, setCategory] = useState(ALL);
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [dialog, setDialog] = useState<{ open: boolean; editing: AppItem | null }>({ open: false, editing: null });
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [hello, setHello] = useState("Hello");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setHello(greeting()), []);

  useEffect(() => {
    if (api.error) {
      toast({ message: `Something went wrong: ${api.error}` });
      api.clearError();
    }
  }, [api, toast]);

  // Keyboard shortcuts: ⌘K / Ctrl+K palette, "n" new app, "/" search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      } else if (!typing && !dialog.open && !palette) {
        if (e.key === "/") { e.preventDefault(); setPalette(true); }
        if (e.key === "n") { e.preventDefault(); setDialog({ open: true, editing: null }); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog.open, palette]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    apps.forEach((a) => counts.set(a.category, (counts.get(a.category) ?? 0) + 1));
    const list = [{ name: ALL, count: apps.length }];
    const favs = apps.filter((a) => a.favorite).length;
    if (favs) list.push({ name: FAVS, count: favs });
    [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).forEach(([name, count]) => list.push({ name, count }));
    return list;
  }, [apps]);

  useEffect(() => {
    if (!categories.some((c) => c.name === category)) setCategory(ALL);
  }, [categories, category]);

  const inCategory = useMemo(
    () => apps.filter((a) => category === ALL || (category === FAVS ? a.favorite : a.category === category)),
    [apps, category],
  );
  const tags = useMemo(() => [...new Set(inCategory.flatMap((a) => a.tags))].sort(), [inCategory]);
  const visible = useMemo(
    () => inCategory.filter((a) => activeTags.every((t) => a.tags.includes(t))),
    [inCategory, activeTags],
  );
  const favorites = useMemo(() => apps.filter((a) => a.favorite), [apps]);
  const recent = useMemo(
    () => apps.filter((a) => a.last_opened_at).sort((a, b) => Date.parse(b.last_opened_at!) - Date.parse(a.last_opened_at!)).slice(0, 6),
    [apps],
  );
  const draggable = category === ALL && activeTags.length === 0;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 6 } }),
  );
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const ids = apps.map((a) => a.id);
    api.reorder(arrayMove(ids, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id))));
  };

  const save = async (data: NewApp) => {
    const editing = dialog.editing;
    setDialog({ open: false, editing: null });
    if (editing) {
      await api.update(editing.id, data);
      toast({ message: `Updated ${data.name}` });
    } else {
      const saved = await api.add(data);
      if (saved) toast({ message: `${data.name} added to your Launchpad ✨` });
    }
  };

  const remove = async (app: AppItem) => {
    const removed = await api.remove(app.id);
    if (removed) toast({ message: `Deleted ${app.name}`, action: { label: "Undo", onClick: () => api.restore([removed]) } });
  };

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify({ version: 1, exported_at: new Date().toISOString(), apps }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `launchpad-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [apps]);

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      const rows: unknown[] = Array.isArray(parsed) ? parsed : parsed.apps;
      const existing = new Set(apps.map((a) => a.url));
      let pos = apps.reduce((m, a) => Math.max(m, a.position), -1);
      const items: AppItem[] = rows
        .filter((r): r is AppItem => !!r && typeof (r as AppItem).url === "string" && typeof (r as AppItem).name === "string")
        .filter((r) => !existing.has(r.url))
        .map((r) => ({
          id: crypto.randomUUID(),
          name: r.name,
          url: r.url,
          description: r.description ?? "",
          category: r.category ?? "General",
          tags: Array.isArray(r.tags) ? r.tags : [],
          icon_seed: r.icon_seed ?? Math.random().toString(36).slice(2, 10),
          icon_style: r.icon_style ?? "auto",
          icon_glyph: r.icon_glyph ?? null,
          favorite: !!r.favorite,
          position: ++pos,
          open_count: r.open_count ?? 0,
          last_opened_at: r.last_opened_at ?? null,
          status: "unknown",
          status_checked_at: null,
          created_at: r.created_at ?? new Date().toISOString(),
        }));
      await api.restore(items);
      api.refreshStatus(items, true);
      toast({ message: items.length ? `Imported ${items.length} app${items.length > 1 ? "s" : ""}` : "Nothing new to import" });
    } catch {
      toast({ message: "That file isn't a valid Launchpad backup" });
    }
  };

  const iconBtn = "grid h-10 w-9 shrink-0 sm:w-10 place-items-center rounded-xl text-muted transition hover:bg-line/10 hover:text-ink";

  return (
    <div className="relative min-h-dvh">
      <Background />
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 sm:pt-10">
        {/* Header */}
        <header className="flex items-center gap-1.5 sm:gap-3">
          <motion.div initial={{ rotate: -20, scale: 0.6, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
            <AppIcon seed="launchpad-brand" name="Launchpad" style="grid" glyph="🚀" size={44} live className="drop-shadow-lg" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted">{hello} 👋</p>
            <h1 className="truncate font-display text-xl font-extrabold tracking-tight sm:text-3xl">Launchpad</h1>
          </div>

          <button onClick={() => setPalette(true)} className="glass hidden h-10 items-center gap-2 rounded-xl px-3 text-sm text-muted transition hover:text-ink sm:flex">
            <Search size={16} /> Search apps
            <kbd className="ml-4 rounded-md border border-line/15 px-1.5 text-[10px]">⌘K</kbd>
          </button>
          <button onClick={() => setPalette(true)} className={`${iconBtn} sm:hidden`} aria-label="Search"><Search size={18} /></button>
          <button onClick={toggleTheme} className={iconBtn} aria-label="Toggle theme">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={theme} initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: 90, scale: 0 }} transition={{ duration: 0.2 }}>
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <div className="relative">
            <button onClick={() => setMenu((m) => !m)} className={iconBtn} aria-label="More" aria-expanded={menu}><MoreVertical size={18} /></button>
            <AnimatePresence>
              {menu && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMenu(false)} />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-12 z-40 w-60 origin-top-right rounded-2xl border border-line/10 bg-surface p-1 text-sm shadow-2xl"
                  >
                    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted">
                      {storeMode === "cloud" ? <><Cloud size={14} /> Synced to the cloud</> : <><HardDrive size={14} /> Saved in this browser</>}
                    </div>
                    <div className="my-1 h-px bg-line/10" />
                    {[
                      { icon: RefreshCw, label: api.checking ? "Checking…" : "Check all statuses", fn: () => api.refreshStatus(undefined, true) },
                      { icon: Download, label: "Export backup", fn: exportJson },
                      { icon: Upload, label: "Import backup", fn: () => fileRef.current?.click() },
                      ...(onSignOut ? [{ icon: KeyRound, label: "Set password", fn: () => setPwOpen(true) }, { icon: LogOut, label: "Sign out", fn: onSignOut }] : []),
                    ].map(({ icon: Icon, label, fn }) => (
                      <button key={label} onClick={() => { setMenu(false); fn(); }} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-line/10">
                        <Icon size={15} /> {label}
                      </button>
                    ))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }} />
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDialog({ open: true, editing: null })}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 sm:px-4"
          >
            <Plus size={18} /> <span className="hidden sm:inline">Add app</span>
          </motion.button>
        </header>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="glass h-48 animate-shimmer rounded-3xl bg-gradient-to-r from-transparent via-line/5 to-transparent bg-[length:200%_100%]" />
            ))}
          </div>
        ) : apps.length === 0 ? (
          <EmptyState onAdd={() => setDialog({ open: true, editing: null })} />
        ) : (
          <>
            {favorites.length > 0 && <Dock apps={favorites} onOpen={api.open} />}

            <section className="mt-6">
              <StatsStrip apps={apps} />
            </section>

            {recent.length > 0 && category === ALL && activeTags.length === 0 && (
              <section className="mt-8">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Jump back in</h2>
                <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
                  {recent.map((a, i) => (
                    <motion.button
                      key={a.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -3 }}
                      onClick={() => api.open(a)}
                      className="group glass flex shrink-0 items-center gap-3 rounded-2xl py-2 pl-2 pr-4 text-left"
                    >
                      <AppIcon seed={a.icon_seed} name={a.name} description={a.description} tags={a.tags} style={a.icon_style} glyph={a.icon_glyph} size={40} />
                      <div>
                        <div className="max-w-[140px] truncate text-sm font-semibold">{a.name}</div>
                        <div className="text-[11px] text-muted">{timeAgo(a.last_opened_at)}</div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-8">
              <FilterBar
                categories={categories}
                active={category}
                onChange={(c) => { setCategory(c); setActiveTags([]); }}
                tags={tags}
                activeTags={activeTags}
                onToggleTag={(t) => setActiveTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))}
              />
            </section>

            <section className="mt-5">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={visible.map((a) => a.id)} strategy={rectSortingStrategy}>
                  <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                    <AnimatePresence mode="popLayout">
                      {visible.map((a, i) => (
                        <AppCard
                          key={a.id}
                          app={a}
                          index={i}
                          draggable={draggable}
                          onOpen={api.open}
                          onEdit={(app) => setDialog({ open: true, editing: app })}
                          onDelete={remove}
                          onToggleFavorite={(app) => api.update(app.id, { favorite: !app.favorite })}
                          onRefresh={(app) => api.refreshStatus([app], true)}
                          onCopy={(app) => navigator.clipboard?.writeText(app.url).then(() => toast({ message: "Link copied" }))}
                        />
                      ))}
                    </AnimatePresence>
                    <motion.button
                      layout
                      onClick={() => setDialog({ open: true, editing: null })}
                      className="group flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-line/15 text-muted transition hover:border-accent/50 hover:bg-accent/5 hover:text-accent"
                    >
                      <motion.span className="grid h-12 w-12 place-items-center rounded-2xl bg-line/5 transition group-hover:rotate-90 group-hover:bg-accent/15">
                        <Plus size={22} />
                      </motion.span>
                      <span className="text-sm font-medium">Add app</span>
                    </motion.button>
                  </motion.div>
                </SortableContext>
              </DndContext>
              {visible.length === 0 && <p className="mt-6 text-center text-sm text-muted">No apps match these filters.</p>}
              {draggable && visible.length > 1 && (
                <p className="mt-6 text-center text-xs text-muted/70">Tip: drag cards to reorder · press <kbd className="rounded border border-line/15 px-1">⌘K</kbd> to search · <kbd className="rounded border border-line/15 px-1">N</kbd> to add</p>
              )}
            </section>
          </>
        )}
      </div>

      <AppDialog
        open={dialog.open}
        editing={dialog.editing}
        categories={categories.filter((c) => c.name !== ALL && c.name !== FAVS).map((c) => c.name)}
        onClose={() => setDialog({ open: false, editing: null })}
        onSave={save}
      />
      <PasswordDialog open={pwOpen} onClose={() => setPwOpen(false)} onDone={() => { setPwOpen(false); toast({ message: "Password saved 🔐 Use it to sign in anywhere" }); }} />
      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        apps={apps}
        theme={theme}
        onLaunch={api.open}
        onAdd={() => setDialog({ open: true, editing: null })}
        onToggleTheme={toggleTheme}
        onRefresh={() => api.refreshStatus(undefined, true)}
        onExport={exportJson}
      />
    </div>
  );
}
