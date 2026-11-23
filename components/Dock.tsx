"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { AppIcon } from "./AppIcon";
import type { AppItem } from "@/lib/types";

/** A magnifying, macOS-style dock for pinned apps. */
export function Dock({ apps, onOpen }: { apps: AppItem[]; onOpen: (a: AppItem) => void }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <div className="-mx-4 flex justify-center overflow-x-auto px-4 pb-2 pt-6 [scrollbar-width:none]">
      <motion.div
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="glass flex h-[76px] items-end gap-3 rounded-[28px] px-4 pb-3 shadow-xl"
      >
        {apps.map((a) => (
          <DockItem key={a.id} app={a} mouseX={mouseX} onOpen={onOpen} />
        ))}
      </motion.div>
    </div>
  );
}

function DockItem({ app, mouseX, onOpen }: { app: AppItem; mouseX: MotionValue<number>; onOpen: (a: AppItem) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return x - b.x - b.width / 2;
  });
  const size = useSpring(useTransform(distance, [-140, 0, 140], [52, 84, 52]), { mass: 0.1, stiffness: 170, damping: 12 });

  return (
    <motion.button
      ref={ref}
      style={{ width: size, height: size }}
      whileTap={{ scale: 0.85, y: 4 }}
      onClick={() => onOpen(app)}
      className="group relative shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[22%]"
      aria-label={`Open ${app.name}`}
    >
      <AppIcon seed={app.icon_seed} name={app.name} description={app.description} tags={app.tags} style={app.icon_style} glyph={app.icon_glyph} size={84} className="h-full w-full drop-shadow-lg" />
      <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2 py-1 text-xs font-medium text-bg opacity-0 shadow-lg transition group-hover:opacity-100">
        {app.name}
      </span>
    </motion.button>
  );
}
