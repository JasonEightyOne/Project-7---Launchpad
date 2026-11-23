import type { AppItem, AppPatch, NewApp } from "@/lib/types";
export { blankApp } from "./blank";
import { supabaseEnabled } from "@/lib/supabase";
import { localStore } from "./local";
import { supabaseStore } from "./supabase";

export interface AppStore {
  list(): Promise<AppItem[]>;
  create(app: NewApp, position: number): Promise<AppItem>;
  update(id: string, patch: AppPatch): Promise<void>;
  remove(id: string): Promise<void>;
  /** Re-insert previously deleted or imported rows as-is. */
  restore(apps: AppItem[]): Promise<void>;
  reorder(order: { id: string; position: number }[]): Promise<void>;
}

export const store: AppStore = supabaseEnabled ? supabaseStore : localStore;
export const storeMode = supabaseEnabled ? "cloud" : "local";
