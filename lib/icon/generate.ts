import { ICON_STYLES, type IconStyle } from "@/lib/types";
import { PALETTES } from "./palettes";
import { emojiFor, initialsFor } from "./glyphs";
import { rng } from "./random";

/** Color tokens resolved by the renderer against the chosen palette. */
export type Fill = "a" | "b" | "c" | "ink" | "light" | "dark";
export type Anim = "float" | "spin" | "spinRev" | "pulse" | "sway" | "none";

export interface Shape {
  tag: "circle" | "ellipse" | "rect" | "path";
  attrs: Record<string, number | string>;
  fill: Fill;
  stroke?: boolean;
  opacity: number;
  anim: Anim;
  dur: number;
  delay: number;
  /** transform-origin for rotations; defaults to the shape's own centre. */
  origin?: string;
  blur?: boolean;
}

export interface IconSpec {
  style: IconStyle;
  palette: readonly [string, string, string, string];
  angle: number;
  shapes: Shape[];
  glyph: string;
  glyphIsEmoji: boolean;
}

export interface IconInput {
  seed: string;
  name: string;
  description?: string;
  tags?: string[];
  style?: IconStyle | "auto";
  glyph?: string | null;
}

const isEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);

function blobPath(r: ReturnType<typeof rng>, cx: number, cy: number, base: number, points: number, wobble: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const rad = base * (1 - wobble + r.next() * wobble * 2);
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  // Closed Catmull-Rom → cubic Bézier.
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % points];
    const p3 = pts[(i + 2) % points];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d + "Z";
}

function wavePath(r: ReturnType<typeof rng>, y: number, amp: number, freq: number) {
  const phase = r.range(0, Math.PI * 2);
  let d = `M-20,${y}`;
  for (let x = -20; x <= 120; x += 4) {
    d += ` L${x},${(y + Math.sin((x / 100) * Math.PI * 2 * freq + phase) * amp).toFixed(2)}`;
  }
  return d + " L120,120 L-20,120Z";
}

const FILLS: Fill[] = ["a", "b", "c", "light"];

export function generateIcon(input: IconInput): IconSpec {
  const r = rng(input.seed);
  const palette = r.pick(PALETTES);
  const angle = r.int(0, 359);
  const style: IconStyle = !input.style || input.style === "auto" ? r.pick(ICON_STYLES) : input.style;
  const shapes: Shape[] = [];

  switch (style) {
    case "orbs": {
      const n = r.int(3, 5);
      for (let i = 0; i < n; i++) {
        shapes.push({
          tag: "circle",
          attrs: { cx: r.range(10, 90), cy: r.range(10, 90), r: r.range(16, 38) },
          fill: r.pick(FILLS),
          opacity: r.range(0.45, 0.85),
          anim: "float",
          dur: r.range(4, 8),
          delay: -r.range(0, 6),
          blur: true,
        });
      }
      break;
    }
    case "waves": {
      const n = r.int(3, 4);
      for (let i = 0; i < n; i++) {
        shapes.push({
          tag: "path",
          attrs: { d: wavePath(r, 35 + i * (50 / n), r.range(4, 9), r.range(1, 2.2)) },
          fill: i % 2 ? "light" : (["a", "b", "c"] as Fill[])[i % 3],
          opacity: 0.25 + i * 0.12,
          anim: "sway",
          dur: r.range(3.5, 6),
          delay: -i * 0.8,
        });
      }
      break;
    }
    case "grid": {
      const cells = r.pick([4, 5, 6]);
      const step = 100 / cells;
      const round = r.next() > 0.5;
      for (let y = 0; y < cells; y++)
        for (let x = 0; x < cells; x++) {
          if (r.next() < 0.25) continue;
          const s = step * r.range(0.35, 0.7);
          shapes.push({
            tag: round ? "circle" : "rect",
            attrs: round
              ? { cx: x * step + step / 2, cy: y * step + step / 2, r: s / 2 }
              : { x: x * step + (step - s) / 2, y: y * step + (step - s) / 2, width: s, height: s, rx: s * 0.25 },
            fill: r.next() > 0.6 ? "light" : r.pick(["a", "c"] as Fill[]),
            opacity: r.range(0.2, 0.7),
            anim: "pulse",
            dur: r.range(1.8, 3.2),
            delay: -(x + y) * 0.18,
          });
        }
      break;
    }
    case "blob": {
      for (let i = 0; i < 2; i++) {
        shapes.push({
          tag: "path",
          attrs: { d: blobPath(r, 50 + r.range(-8, 8), 50 + r.range(-8, 8), 34 - i * 9, r.int(5, 8), 0.28) },
          fill: i === 0 ? "light" : r.pick(["a", "c"] as Fill[]),
          opacity: i === 0 ? 0.28 : 0.55,
          anim: i === 0 ? "spin" : "spinRev",
          dur: r.range(14, 24),
          delay: 0,
          origin: "50px 50px",
        });
      }
      break;
    }
    case "rings": {
      const cx = r.pick([50, 30, 70]);
      const cy = r.pick([50, 30, 70]);
      const n = r.int(3, 5);
      for (let i = 0; i < n; i++) {
        const rad = 12 + i * r.range(9, 13);
        const circ = 2 * Math.PI * rad;
        shapes.push({
          tag: "circle",
          attrs: {
            cx, cy, r: rad,
            "stroke-width": r.range(2.5, 6),
            "stroke-dasharray": `${(circ * r.range(0.2, 0.6)).toFixed(1)} ${(circ * r.range(0.05, 0.3)).toFixed(1)}`,
            "stroke-linecap": "round",
          },
          fill: i % 2 ? "light" : "c",
          stroke: true,
          opacity: r.range(0.45, 0.85),
          anim: i % 2 ? "spin" : "spinRev",
          dur: r.range(8, 16),
          delay: 0,
          origin: `${cx}px ${cy}px`,
        });
      }
      break;
    }
    case "rays": {
      const n = r.pick([8, 10, 12, 16]);
      const ox = r.pick([0, 50, 100]);
      const oy = r.pick([0, 100]);
      for (let i = 0; i < n; i += 2) {
        const a1 = (i / n) * Math.PI * 2;
        const a2 = ((i + 1) / n) * Math.PI * 2;
        const L = 160;
        shapes.push({
          tag: "path",
          attrs: { d: `M${ox},${oy} L${ox + Math.cos(a1) * L},${oy + Math.sin(a1) * L} L${ox + Math.cos(a2) * L},${oy + Math.sin(a2) * L}Z` },
          fill: "light",
          opacity: 0.16,
          anim: "spin",
          dur: 30,
          delay: 0,
          origin: `${ox}px ${oy}px`,
        });
      }
      shapes.push({
        tag: "circle",
        attrs: { cx: ox, cy: oy, r: r.range(18, 30) },
        fill: "c",
        opacity: 0.7,
        anim: "pulse",
        dur: 3,
        delay: 0,
        blur: true,
      });
      break;
    }
    case "stack": {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const w = 52 - i * 6;
        shapes.push({
          tag: "rect",
          attrs: {
            x: 50 - w / 2 + r.range(-6, 6),
            y: 50 - w / 2 + (i - 1) * 10,
            width: w,
            height: w * 0.72,
            rx: 9,
            transform: `rotate(${r.range(-18, 18).toFixed(1)} 50 50)`,
          },
          fill: i === n - 1 ? "light" : (["a", "c"] as Fill[])[i % 2],
          opacity: 0.35 + i * 0.18,
          anim: "float",
          dur: r.range(3.5, 5),
          delay: -i * 0.6,
        });
      }
      break;
    }
    case "petals": {
      const n = r.pick([5, 6, 8]);
      const len = r.range(22, 30);
      for (let i = 0; i < n; i++) {
        const a = (360 / n) * i;
        shapes.push({
          tag: "ellipse",
          attrs: { cx: 50, cy: 50 - len / 1.4, rx: len / 3.2, ry: len / 1.3, transform: `rotate(${a} 50 50)` },
          fill: i % 2 ? "light" : "c",
          opacity: 0.38,
          anim: "spin",
          dur: 20,
          delay: 0,
          origin: "50px 50px",
        });
      }
      break;
    }
  }

  const extra = [input.description ?? "", ...(input.tags ?? [])].join(" ");
  let glyph: string;
  if (input.glyph && input.glyph.trim()) glyph = input.glyph.trim();
  else glyph = emojiFor(input.name, extra) ?? initialsFor(input.name || "App");

  return { style, palette, angle, shapes, glyph, glyphIsEmoji: isEmoji(glyph) };
}
