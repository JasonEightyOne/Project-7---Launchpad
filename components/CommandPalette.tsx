"use client";

import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Moon, Plus, RefreshCw, Search, Star, Sun } from "lucide-react";
import { AppIcon } from "./AppIcon";
import { StatusDot } from "./StatusDot";
import { hostOf } from "@/lib/format";
import type { AppItem } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  apps: AppItem[];
  theme: "light" | "dark";
  onLaunch: (a: AppItem) => void;
  onAdd: () => void;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onExport: () => void;
}

export function CommandPalette({ open, onOpenChange, apps, theme, onLaunch, onAdd, onToggleTheme, onRefresh, onExport }: Props) {
  const run = (fn: () => void) => () => {
    onOpenChange(false);
    fn();
  };
  // Most-used first so frequent apps surface at the top before typing.
  const ranked = [...apps].sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.open_count - a.open_count);
  const item = "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm";

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-line/10 bg-surface shadow-2xl"
          >
            <Command label="Command palette" loop onKeyDown={(e) => e.key === "Escape" && onOpenChange(false)}>
              <div className="flex items-center gap-3 border-b border-line/10 px-4">
                <Search size={18} className="text-muted" />
                <Command.Input autoFocus placeholder="Search apps or type a command…" className="h-14 w-full bg-transparent text-[15px] outline-none placeholder:text-muted" />
                <kbd className="rounded-md border border-line/15 px-1.5 py-0.5 text-[10px] text-muted">ESC</kbd>
              </div>
              <Command.List className="max-h-[50vh] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-8 text-center text-sm text-muted">No matches. Try another word.</Command.Empty>
                {ranked.length > 0 && (
                  <Command.Group heading="Apps" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted">
                    {ranked.map((a) => (
                      <Command.Item key={a.id} value={`${a.name} ${hostOf(a.url)} ${a.category} ${a.tags.join(" ")} ${a.id}`} onSelect={run(() => onLaunch(a))} className={`group ${item}`}>
                        <AppIcon seed={a.icon_seed} name={a.name} description={a.description} tags={a.tags} style={a.icon_style} glyph={a.icon_glyph} size={32} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 truncate font-medium">
                            {a.name} {a.favorite && <Star size={12} className="text-amber-400" fill="currentColor" />}
                          </div>
                          <div className="truncate text-xs text-muted">{hostOf(a.url)}</div>
                        </div>
                        <StatusDot status={a.status} />
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}
                <Command.Group heading="Actions" className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted">
                  <Command.Item onSelect={run(onAdd)} className={item}><Plus size={16} /> Add a new app</Command.Item>
                  <Command.Item onSelect={run(onRefresh)} className={item}><RefreshCw size={16} /> Check all statuses</Command.Item>
                  <Command.Item onSelect={run(onToggleTheme)} className={item}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} Switch to {theme === "dark" ? "light" : "dark"} mode</Command.Item>
                  <Command.Item onSelect={run(onExport)} className={item}><Download size={16} /> Export backup (JSON)</Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
