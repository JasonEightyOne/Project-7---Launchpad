"use client";

import { motion } from "framer-motion";

interface Props {
  categories: { name: string; count: number }[];
  active: string;
  onChange: (c: string) => void;
  tags: string[];
  activeTags: string[];
  onToggleTag: (t: string) => void;
}

export function FilterBar({ categories, active, onChange, tags, activeTags, onToggleTag }: Props) {
  return (
    <div className="space-y-3">
      <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <div className="glass inline-flex gap-1 rounded-2xl p-1">
          {categories.map((c) => (
            <button
              key={c.name}
              onClick={() => onChange(c.name)}
              className={`relative whitespace-nowrap rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors ${active === c.name ? "text-white" : "text-muted hover:text-ink"}`}
            >
              {active === c.name && (
                <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 shadow-md shadow-violet-500/30" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">
                {c.name} <span className="ml-0.5 text-xs opacity-60">{c.count}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((t) => {
            const on = activeTags.includes(t);
            return (
              <motion.button
                key={t}
                whileTap={{ scale: 0.92 }}
                onClick={() => onToggleTag(t)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${on ? "border-accent bg-accent/15 text-accent" : "border-line/10 text-muted hover:border-line/25 hover:text-ink"}`}
              >
                #{t}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
