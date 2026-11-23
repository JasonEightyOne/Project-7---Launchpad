"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Copy, ExternalLink, MoreHorizontal, Pencil, RefreshCw, Star, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppIcon } from "./AppIcon";
import { StatusDot } from "./StatusDot";
import { hostOf, previewUrl, timeAgo } from "@/lib/format";
import type { AppItem } from "@/lib/types";

interface Props {
  app: AppItem;
  index: number;
  draggable: boolean;
  onOpen: (a: AppItem) => void;
  onEdit: (a: AppItem) => void;
  onDelete: (a: AppItem) => void;
  onToggleFavorite: (a: AppItem) => void;
  onRefresh: (a: AppItem) => void;
  onCopy: (a: AppItem) => void;
}

export function AppCard({ app, index, draggable, onOpen, onEdit, onDelete, onToggleFavorite, onRefresh, onCopy }: Props) {
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: app.id, disabled: !draggable });

  // 3D tilt following the pointer.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotX = useSpring(useTransform(py, [0, 1], [8, -8]), { stiffness: 200, damping: 18 });
  const rotY = useSpring(useTransform(px, [0, 1], [-8, 8]), { stiffness: 200, damping: 18 });
  const glowX = useTransform(px, (v) => `${v * 100}%`);
  const glowY = useTransform(py, (v) => `${v * 100}%`);
  const spotlight = useTransform([glowX, glowY], ([x, y]) => `radial-gradient(240px circle at ${x} ${y}, rgb(var(--accent) / 0.16), transparent 70%)`);

  // Swallow the click that follows a drop so dragging doesn't open the app.
  const justDragged = useRef(false);
  useEffect(() => {
    if (isDragging) justDragged.current = true;
    else if (justDragged.current) {
      const t = setTimeout(() => (justDragged.current = false), 150);
      return () => clearTimeout(t);
    }
  }, [isDragging]);

  const [menu, setMenu] = useState(false);
  const [preview, setPreview] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || previewFailed) return;
    hoverTimer.current = setTimeout(() => setPreview(true), 900);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    clearTimeout(hoverTimer.current);
    setPreview(false);
  };

  const isTemp = app.id.startsWith("temp-");

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging || menu || preview ? 30 : undefined }}
      className="relative touch-manipulation"
      {...listeners}
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: isTemp ? 0.6 : 1, y: 0, scale: isDragging ? 1.06 : 1 }}
        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 260, damping: 24, delay: Math.min(index * 0.035, 0.4) }}
        style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 800 }}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        className={`group glass relative flex h-full cursor-pointer select-none flex-col rounded-3xl p-3 outline-none sm:p-4 transition-shadow duration-300 hover:shadow-[0_20px_60px_-15px_rgb(var(--accent)/0.45)] focus-visible:ring-2 focus-visible:ring-accent ${isDragging ? "shadow-2xl ring-2 ring-accent/50" : ""}`}
        tabIndex={0}
        role="link"
        aria-label={`Open ${app.name}`}
        onClick={() => !justDragged.current && onOpen(app)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onOpen(app);
        }}
      >
        {/* Spotlight glow */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlight }}
        />

        <div className="relative flex items-start justify-between">
          <motion.div whileHover={{ scale: 1.06, rotate: -3 }} transition={{ type: "spring", stiffness: 300, damping: 15 }} className="drop-shadow-xl">
            <AppIcon seed={app.icon_seed} name={app.name} description={app.description} tags={app.tags} style={app.icon_style} glyph={app.icon_glyph} size={64} className="h-12 w-12 sm:h-16 sm:w-16" />
          </motion.div>
          <div className="flex items-center gap-0.5" onPointerDown={(e) => e.stopPropagation()}>
            <motion.button
              whileTap={{ scale: 0.8 }}
              animate={app.favorite ? { rotate: [0, -20, 15, 0], scale: [1, 1.3, 1] } : {}}
              className={`rounded-full p-1.5 transition ${app.favorite ? "text-amber-400" : "text-muted opacity-0 hover:text-ink group-hover:opacity-100 focus-visible:opacity-100"}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(app);
              }}
              aria-label={app.favorite ? "Unpin from favorites" : "Pin to favorites"}
            >
              <Star size={16} fill={app.favorite ? "currentColor" : "none"} />
            </motion.button>
            <div ref={menuRef} className="relative">
              <button
                className="rounded-full p-1.5 text-muted opacity-0 transition hover:bg-line/10 hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenu((m) => !m);
                }}
                aria-label="More actions"
                aria-expanded={menu}
              >
                <MoreHorizontal size={16} />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-8 z-40 w-44 origin-top-right overflow-hidden rounded-2xl border border-line/10 bg-surface p-1 text-sm shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {[
                      { icon: ExternalLink, label: "Open", fn: () => onOpen(app) },
                      { icon: Pencil, label: "Edit", fn: () => onEdit(app) },
                      { icon: Copy, label: "Copy link", fn: () => onCopy(app) },
                      { icon: RefreshCw, label: "Check status", fn: () => onRefresh(app) },
                      { icon: Trash2, label: "Delete", fn: () => onDelete(app), danger: true },
                    ].map(({ icon: Icon, label, fn, danger }) => (
                      <button
                        key={label}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-line/10 ${danger ? "text-rose-500" : ""}`}
                        onClick={() => {
                          setMenu(false);
                          fn();
                        }}
                      >
                        <Icon size={15} /> {label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="relative mt-3 min-w-0 flex-1 sm:mt-4">
          <h3 className="truncate font-display text-[15px] font-semibold tracking-tight sm:text-[17px]">{app.name}</h3>
          <p className="truncate text-xs text-muted">{hostOf(app.url)}</p>
          {app.description && <div className="mt-2 hidden sm:block"><p className="line-clamp-2 text-[13px] leading-snug text-muted">{app.description}</p></div>}
        </div>

        {app.tags.length > 0 && (
          <div className="relative mt-3 hidden flex-wrap gap-1 sm:flex">
            {app.tags.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full bg-line/[0.07] px-2 py-0.5 text-[11px] font-medium text-muted">
                #{t}
              </span>
            ))}
          </div>
        )}

        <div className="relative mt-3 flex items-center justify-between gap-2 border-t border-line/[0.07] pt-3 text-[11px] text-muted">
          <StatusDot status={app.status} showLabel />
          <span title={`Last opened ${timeAgo(app.last_opened_at)}`}>
            {app.open_count} {app.open_count === 1 ? "open" : "opens"}
          </span>
        </div>
      </motion.div>

      {/* Screenshot preview on long hover */}
      <AnimatePresence>
        {preview && !isDragging && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 hidden w-72 -translate-x-1/2 overflow-hidden rounded-2xl border border-line/10 bg-surface shadow-2xl [@media(hover:hover)]:block"
          >
            <div className="relative aspect-[16/10] w-full bg-gradient-to-r from-line/5 via-line/10 to-line/5 bg-[length:200%_100%] animate-shimmer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl(app.url)}
                alt={`Preview of ${app.name}`}
                className="absolute inset-0 h-full w-full object-cover object-top"
                onError={() => {
                  setPreviewFailed(true);
                  setPreview(false);
                }}
              />
            </div>
            <div className="truncate px-3 py-2 text-xs text-muted">{app.url}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
