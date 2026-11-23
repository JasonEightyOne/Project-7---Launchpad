"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";

/** Slowly drifting aurora blobs that gently follow the pointer. */
export function Background() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 30, damping: 20 });
  const y = useSpring(my, { stiffness: 30, damping: 20 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 60);
      my.set((e.clientY / window.innerHeight - 0.5) * 60);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div style={{ x, y }} className="absolute inset-[-20%]">
        <div className="absolute left-[5%] top-[0%] h-[55vmax] w-[55vmax] animate-drift rounded-full opacity-50 blur-[90px]" style={{ background: "var(--aurora-1)" }} />
        <div className="absolute right-[0%] top-[20%] h-[45vmax] w-[45vmax] animate-drift rounded-full opacity-40 blur-[90px] [animation-delay:-8s]" style={{ background: "var(--aurora-2)" }} />
        <div className="absolute bottom-[-10%] left-[30%] h-[40vmax] w-[40vmax] animate-drift rounded-full opacity-35 blur-[90px] [animation-delay:-15s]" style={{ background: "var(--aurora-3)" }} />
      </motion.div>
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: "radial-gradient(rgb(var(--line) / 0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
    </div>
  );
}
