import type { AppItem, NewApp } from "@/lib/types";

export function blankApp(app: NewApp, position: number, id = crypto.randomUUID()): AppItem {
  return {
    ...app,
    id,
    favorite: false,
    position,
    open_count: 0,
    last_opened_at: null,
    status: "unknown",
    status_checked_at: null,
    created_at: new Date().toISOString(),
  };
}
