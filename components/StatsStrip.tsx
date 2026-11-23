"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Activity, LayoutGrid, MousePointerClick, Trophy } from "lucide-react";
import { useEffect } from "react";
import type { AppItem } from "@/lib/types";

function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const c = animate(mv, value, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    return c.stop;
  }, [mv, value]);
  return <motion.span>{rounded}</motion.span>;
}

export function StatsStrip({ apps }: { apps: AppItem[] }) {
  const online = apps.filter((a) => a.status === "up" || a.status === "slow").length;
  const checked = apps.filter((a) => a.status !== "unknown").length;
  const opens = apps.reduce((s, a) => s + a.open_count, 0);
  const top = [...apps].sort((a, b) => b.open_count - a.open_count)[0];

  const tiles = [
    { icon: LayoutGrid, label: "Apps", value: <CountUp value={apps.length} />, tint: "from-violet-500/20" },
    { icon: Activity, label: "Online", value: <><CountUp value={online} /><span className="text-base text-muted">/{checked || apps.length}</span></>, tint: "from-emerald-500/20" },
    { icon: MousePointerClick, label: "Total opens", value: <CountUp value={opens} />, tint: "from-sky-500/20" },
    { icon: Trophy, label: "Most used", value: <span className="truncate text-lg">{top && top.open_count > 0 ? top.name : "—"}</span>, tint: "from-amber-500/20" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(({ icon: Icon, label, value, tint }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i, type: "spring", stiffness: 260, damping: 24 }}
          className={`glass relative overflow-hidden rounded-2xl bg-gradient-to-br ${tint} to-transparent p-4`}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-muted">
            <Icon size={14} /> {label}
          </div>
          <div className="mt-1 flex min-w-0 items-baseline font-display text-2xl font-bold tracking-tight">{value}</div>
        </motion.div>
      ))}
    </div>
  );
}
