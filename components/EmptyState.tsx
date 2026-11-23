"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { AppIcon } from "./AppIcon";

const DEMO = [
  { seed: "aurora7", name: "Budget", style: "orbs" },
  { seed: "kite22", name: "Notes", style: "waves" },
  { seed: "pixel9", name: "Game", style: "grid" },
  { seed: "bloom3", name: "Garden", style: "petals" },
  { seed: "sonar1", name: "Music", style: "rings" },
] as const;

export function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass mx-auto mt-6 flex max-w-xl flex-col items-center rounded-[32px] px-6 py-14 text-center">
      <div className="relative mb-8 flex h-28 items-center">
        {DEMO.map((d, i) => (
          <motion.div
            key={d.seed}
            className="-mx-2 drop-shadow-xl"
            style={{ zIndex: i === 2 ? 5 : 5 - Math.abs(2 - i) }}
            initial={{ y: 30, opacity: 0, rotate: (i - 2) * 12 }}
            animate={{ y: [0, -10, 0], opacity: 1, rotate: (i - 2) * 10 }}
            transition={{ y: { duration: 3 + i * 0.3, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }, opacity: { delay: i * 0.08 } }}
          >
            <AppIcon seed={d.seed} name={d.name} style={d.style} size={i === 2 ? 84 : 64} live />
          </motion.div>
        ))}
      </div>
      <h2 className="font-display text-3xl font-bold tracking-tight">Your launchpad is empty</h2>
      <p className="mt-2 max-w-sm text-muted">Paste the link to an app you&apos;ve built. We&apos;ll fetch its name and design a one-of-a-kind icon for it.</p>
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={onAdd}
        className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 font-semibold text-white shadow-xl shadow-violet-500/30"
      >
        <Plus size={18} /> Add your first app
      </motion.button>
    </motion.div>
  );
}
