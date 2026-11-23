export type AppStatus = "up" | "slow" | "down" | "unknown";

export const ICON_STYLES = ["orbs", "waves", "grid", "blob", "rings", "rays", "stack", "petals"] as const;
export type IconStyle = (typeof ICON_STYLES)[number];

export interface AppItem {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  icon_seed: string;
  /** "auto" lets the seed pick a style. */
  icon_style: IconStyle | "auto";
  /** Custom glyph (emoji or 1-2 chars). null = automatic. */
  icon_glyph: string | null;
  favorite: boolean;
  position: number;
  open_count: number;
  last_opened_at: string | null;
  status: AppStatus;
  status_checked_at: string | null;
  created_at: string;
}

export type NewApp = Pick<AppItem, "name" | "url" | "description" | "category" | "tags" | "icon_seed" | "icon_style" | "icon_glyph">;
export type AppPatch = Partial<Omit<AppItem, "id" | "created_at">>;
