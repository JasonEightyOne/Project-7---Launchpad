import type { AppStatus } from "@/lib/types";

const MAP: Record<AppStatus, { color: string; label: string }> = {
  up: { color: "bg-emerald-400", label: "Online" },
  slow: { color: "bg-amber-400", label: "Slow" },
  down: { color: "bg-rose-500", label: "Unreachable" },
  unknown: { color: "bg-zinc-400", label: "Not checked" },
};

export function StatusDot({ status, showLabel = false }: { status: AppStatus; showLabel?: boolean }) {
  const { color, label } = MAP[status];
  return (
    <span className="inline-flex items-center gap-1.5" title={label}>
      <span className="relative flex h-2.5 w-2.5">
        {status === "up" && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${color} opacity-50`} />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color} ${status === "down" ? "animate-pulseDot" : ""}`} />
      </span>
      <span className={showLabel ? "text-xs text-muted" : "sr-only"}>{label}</span>
    </span>
  );
}
