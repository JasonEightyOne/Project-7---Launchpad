"use client";

import { useId, useMemo } from "react";
import { generateIcon, type Fill, type IconInput } from "@/lib/icon/generate";

interface Props extends IconInput {
  size?: number;
  /** Animate continuously (otherwise animates only while a parent `.group` is hovered). */
  live?: boolean;
  hideGlyph?: boolean;
  className?: string;
}

export function AppIcon({ size = 64, live = false, hideGlyph = false, className = "", ...input }: Props) {
  const uid = useId().replace(/:/g, "");
  const spec = useMemo(
    () => generateIcon(input),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input.seed, input.name, input.description, input.style, input.glyph, (input.tags ?? []).join(",")],
  );
  const [a, b, c, ink] = spec.palette;
  const color = (f: Fill) => ({ a, b, c, ink, light: "#ffffff", dark: "#0b0b14" })[f];
  const rad = (spec.angle * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50, y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50, y2 = 50 + Math.sin(rad) * 50;
  const glyphLen = [...spec.glyph].length;
  const fontSize = spec.glyphIsEmoji ? 42 : glyphLen > 1 ? 36 : 46;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`app-icon ${live ? "live" : ""} ${className}`}
      role="img"
      aria-label={`${input.name} icon`}
    >
      <defs>
        <linearGradient id={`g${uid}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0%" stopColor={a} />
          <stop offset="55%" stopColor={b} />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
        <radialGradient id={`s${uid}`} cx="30%" cy="20%" r="80%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`b${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`t${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.28" />
        </filter>
        <clipPath id={`c${uid}`}>
          <rect width="100" height="100" rx="24" />
        </clipPath>
      </defs>
      <g clipPath={`url(#c${uid})`}>
        <rect width="100" height="100" fill={`url(#g${uid})`} />
        {spec.shapes.map((s, i) => {
          const Tag = s.tag;
          const paint = color(s.fill);
          const style: React.CSSProperties = {
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
            ...(s.origin ? { transformOrigin: s.origin, transformBox: "view-box" } : {}),
          };
          return (
            <g key={i} className={s.anim !== "none" ? `ai-anim ai-${s.anim}` : undefined} style={style}>
              <Tag
                {...s.attrs}
                fill={s.stroke ? "none" : paint}
                stroke={s.stroke ? paint : undefined}
                opacity={s.opacity}
                filter={s.blur ? `url(#b${uid})` : undefined}
              />
            </g>
          );
        })}
        <rect width="100" height="100" fill={`url(#s${uid})`} />
        {!hideGlyph && <text
          x="50"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          fontWeight={700}
          fill={ink}
          filter={`url(#t${uid})`}
          className="ai-glyph"
          style={{ fontFamily: "var(--font-display), system-ui, sans-serif", letterSpacing: "-0.02em" }}
        >
          {spec.glyph}
        </text>}
      </g>
      <rect x="0.75" y="0.75" width="98.5" height="98.5" rx="23.5" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="1.5" />
    </svg>
  );
}
