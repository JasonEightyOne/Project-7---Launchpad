"use client";

import { useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { Background } from "@/components/Background";
import { ICON_STYLES } from "@/lib/types";

const NAMES = ["Budget Buddy", "Recipe Box", "Habit Tracker", "Pixel Quest", "Daily Journal", "Weather Now", "Code Snippets", "Focus Timer", "Travel Planner", "Music Mixer", "Team CRM", "Plant Care", "Study Cards", "Photo Vault", "Chat Assistant", "Stock Watch"];

/** Dev page for eyeballing the icon generator: /gallery */
export default function Gallery() {
  const [salt, setSalt] = useState(0);
  return (
    <main className="relative mx-auto max-w-6xl px-6 py-10">
      <Background />
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">Icon gallery</h1>
        <button onClick={() => setSalt((s) => s + 1)} className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-bg">Reroll</button>
      </div>
      {ICON_STYLES.map((style) => (
        <section key={style} className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{style}</h2>
          <div className="flex flex-wrap gap-4">
            {NAMES.slice(0, 8).map((name, i) => (
              <div key={name} className="group flex w-20 flex-col items-center gap-1.5">
                <AppIcon seed={`${style}-${i}-${salt}`} name={name} style={style} size={72} className="drop-shadow-lg" />
                <span className="w-full truncate text-center text-[11px] text-muted">{name}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
