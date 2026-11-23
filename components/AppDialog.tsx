"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Shuffle, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppIcon } from "./AppIcon";
import { Modal } from "./Modal";
import { normalizeUrl } from "@/lib/format";
import { randomSeed } from "@/lib/icon/random";
import { ICON_STYLES, type AppItem, type IconStyle, type NewApp } from "@/lib/types";

const QUICK_GLYPHS = ["🚀", "✨", "📊", "💬", "🎮", "📝", "💰", "🎨", "🔧", "🧠", "📚", "🌱"];

interface Props {
  open: boolean;
  editing: AppItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (app: NewApp) => void;
}

const empty = (): NewApp => ({ name: "", url: "", description: "", category: "", tags: [], icon_seed: randomSeed(), icon_style: "auto", icon_glyph: null });

export function AppDialog({ open, editing, categories, onClose, onSave }: Props) {
  const [form, setForm] = useState<NewApp>(empty);
  const [tagInput, setTagInput] = useState("");
  const [fetching, setFetching] = useState(false);
  const [spin, setSpin] = useState(0);
  const touched = useRef({ name: false, description: false });
  const lastFetched = useRef("");

  useEffect(() => {
    if (!open) return;
    touched.current = { name: !!editing, description: !!editing };
    lastFetched.current = editing?.url ?? "";
    setTagInput("");
    setForm(
      editing
        ? { name: editing.name, url: editing.url, description: editing.description, category: editing.category, tags: editing.tags, icon_seed: editing.icon_seed, icon_style: editing.icon_style, icon_glyph: editing.icon_glyph }
        : empty(),
    );
  }, [open, editing]);

  // Auto-fill name & description from the page's metadata.
  useEffect(() => {
    const url = normalizeUrl(form.url);
    if (!open || !/^https?:\/\/[^/\s]+\.[^/\s]+/.test(url) || url === lastFetched.current) return;
    const t = setTimeout(async () => {
      lastFetched.current = url;
      setFetching(true);
      try {
        const res = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
        const meta = (await res.json()) as { title?: string; description?: string };
        setForm((f) => ({
          ...f,
          name: !touched.current.name && meta.title ? meta.title.slice(0, 60) : f.name,
          description: !touched.current.description && meta.description ? meta.description : f.description,
        }));
      } catch {
        /* metadata is optional */
      } finally {
        setFetching(false);
      }
    }, 600);
    return () => clearTimeout(t);
  }, [form.url, open]);

  const set = <K extends keyof NewApp>(k: K, v: NewApp[K]) => setForm((f) => ({ ...f, [k]: v }));
  const addTag = (raw: string) => {
    const tag = raw.trim().replace(/^#/, "").toLowerCase();
    if (tag && !form.tags.includes(tag)) set("tags", [...form.tags, tag].slice(0, 8));
    setTagInput("");
  };
  const shuffle = () => {
    set("icon_seed", randomSeed());
    setSpin((s) => s + 1);
  };

  const url = normalizeUrl(form.url);
  const valid = form.name.trim() && /^https?:\/\/\S+\.\S+/.test(url);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const pending = tagInput.trim() ? [...form.tags, tagInput.trim().replace(/^#/, "").toLowerCase()] : form.tags;
    onSave({ ...form, url, name: form.name.trim(), description: form.description.trim(), category: form.category.trim() || "General", tags: [...new Set(pending)] });
  };

  const iconProps = { seed: form.icon_seed, name: form.name || "New app", description: form.description, tags: form.tags, glyph: form.icon_glyph };
  const input = "w-full rounded-xl border border-line/10 bg-line/[0.04] px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted/70 focus:border-accent/60 focus:ring-4 focus:ring-accent/15";

  return (
    <Modal open={open} onClose={onClose} label={editing ? "Edit app" : "Add app"} className="sm:max-w-3xl">
      <form onSubmit={submit} className="grid gap-0 md:grid-cols-[1fr_280px]">
        {/* Fields */}
        <div className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight">{editing ? "Edit app" : "Add an app"}</h2>
            <button type="button" onClick={onClose} className="rounded-full p-2 text-muted transition hover:bg-line/10 hover:text-ink md:hidden" aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Link</span>
            <div className="relative">
              <input autoFocus className={input} placeholder="https://my-cool-app.vercel.app" value={form.url} onChange={(e) => set("url", e.target.value)} inputMode="url" />
              {fetching && <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted" />}
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Name</span>
            <input className={input} placeholder="Budget Buddy" value={form.name} maxLength={60} onChange={(e) => { touched.current.name = true; set("name", e.target.value); }} />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Description <span className="normal-case tracking-normal opacity-70">(optional)</span></span>
            <textarea className={`${input} resize-none`} rows={2} placeholder="What does it do?" value={form.description} maxLength={240} onChange={(e) => { touched.current.description = true; set("description", e.target.value); }} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Category</span>
              <input className={input} list="categories" placeholder="General" value={form.category} maxLength={30} onChange={(e) => set("category", e.target.value)} />
              <datalist id="categories">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
            </label>
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Tags</span>
              <div className={`${input} flex flex-wrap items-center gap-1.5 !py-2`}>
                <AnimatePresence>
                  {form.tags.map((t) => (
                    <motion.button
                      key={t}
                      type="button"
                      layout
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.6, opacity: 0 }}
                      onClick={() => set("tags", form.tags.filter((x) => x !== t))}
                      className="flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent"
                      aria-label={`Remove tag ${t}`}
                    >
                      #{t} <X size={11} />
                    </motion.button>
                  ))}
                </AnimatePresence>
                <input
                  className="min-w-[60px] flex-1 bg-transparent outline-none placeholder:text-muted/70"
                  placeholder={form.tags.length ? "" : "ai, tools…"}
                  value={tagInput}
                  onChange={(e) => (e.target.value.endsWith(",") ? addTag(e.target.value.slice(0, -1)) : setTagInput(e.target.value))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && tagInput.trim()) { e.preventDefault(); addTag(tagInput); }
                    if (e.key === "Backspace" && !tagInput && form.tags.length) set("tags", form.tags.slice(0, -1));
                  }}
                  onBlur={() => tagInput.trim() && addTag(tagInput)}
                />
              </div>
            </div>
          </div>

          <div className="hidden gap-2 pt-2 md:flex">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-line/10 hover:text-ink">Cancel</button>
            <SaveButton valid={!!valid} editing={!!editing} />
          </div>
        </div>

        {/* Icon designer */}
        <div className="relative flex flex-col items-center gap-4 overflow-hidden border-t border-line/10 bg-line/[0.03] p-6 md:border-l md:border-t-0">
          <span className="self-start text-xs font-semibold uppercase tracking-wider text-muted">
            <Sparkles size={12} className="mr-1 inline" /> Your icon
          </span>
          <div className="relative grid h-36 w-36 place-items-center">
            <div className="absolute inset-2 rounded-[32px] opacity-60 blur-2xl" style={{ background: "rgb(var(--accent) / .5)" }} />
            <AnimatePresence mode="popLayout">
              <motion.div
                key={form.icon_seed + form.icon_style}
                initial={{ rotate: spin % 2 ? -90 : 90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: spin % 2 ? 90 : -90, scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="relative drop-shadow-2xl"
              >
                <AppIcon {...iconProps} style={form.icon_style} size={128} live />
              </motion.div>
            </AnimatePresence>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={shuffle}
            className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg shadow-lg transition hover:opacity-90"
          >
            <motion.span key={spin} animate={{ rotate: 360 }} transition={{ duration: 0.5 }}>
              <Shuffle size={15} />
            </motion.span>
            Shuffle
          </motion.button>

          <div className="w-full">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted">Style</span>
            <div className="grid grid-cols-5 gap-1.5">
              {(["auto", ...ICON_STYLES] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  title={s}
                  onClick={() => set("icon_style", s as IconStyle | "auto")}
                  className={`group relative rounded-xl p-0.5 transition ${form.icon_style === s ? "ring-2 ring-accent" : "opacity-70 hover:opacity-100"}`}
                >
                  {s === "auto" ? (
                    <span className="grid aspect-square place-items-center rounded-[10px] bg-line/10 text-[10px] font-bold uppercase text-muted">Auto</span>
                  ) : (
                    <AppIcon {...iconProps} style={s} hideGlyph size={40} className="h-auto w-full" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted">Symbol</span>
            <div className="flex flex-wrap gap-1">
              <button type="button" onClick={() => set("icon_glyph", null)} className={`rounded-lg px-2 py-1 text-xs font-semibold ${form.icon_glyph === null ? "bg-accent text-white" : "bg-line/10 text-muted"}`}>
                Auto
              </button>
              {QUICK_GLYPHS.map((g) => (
                <button key={g} type="button" onClick={() => set("icon_glyph", g)} className={`rounded-lg px-1.5 py-0.5 text-base transition hover:scale-125 ${form.icon_glyph === g ? "bg-accent/20 ring-1 ring-accent" : ""}`}>
                  {g}
                </button>
              ))}
              <input
                className="w-14 rounded-lg border border-line/10 bg-transparent px-2 py-0.5 text-center text-sm outline-none focus:border-accent"
                placeholder="Aa"
                maxLength={4}
                value={form.icon_glyph && !QUICK_GLYPHS.includes(form.icon_glyph) ? form.icon_glyph : ""}
                onChange={(e) => set("icon_glyph", e.target.value || null)}
                aria-label="Custom symbol or letters"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2 border-t border-line/10 p-4 md:hidden">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl px-4 py-3 text-sm font-medium text-muted hover:bg-line/10">Cancel</button>
          <SaveButton valid={!!valid} editing={!!editing} className="flex-1" />
        </div>
      </form>
    </Modal>
  );
}

function SaveButton({ valid, editing, className = "" }: { valid: boolean; editing: boolean; className?: string }) {
  return (
    <motion.button
      type="submit"
      disabled={!valid}
      whileTap={{ scale: 0.96 }}
      className={`rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {editing ? "Save changes" : "Add to Launchpad"}
    </motion.button>
  );
}
