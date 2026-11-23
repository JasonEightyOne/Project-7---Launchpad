import type { AppItem } from "@/lib/types";
import type { AppStore } from "./index";
import { blankApp } from "./blank";

const KEY = "app-launcher:apps:v1";

function read(): AppItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AppItem[]) : [];
  } catch {
    return [];
  }
}
function write(apps: AppItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(apps));
  } catch {
    /* storage full or blocked: keep in-memory state only */
  }
}

export const localStore: AppStore = {
  async list() {
    return read().sort((a, b) => a.position - b.position);
  },
  async create(app, position) {
    const item = blankApp(app, position);
    write([...read(), item]);
    return item;
  },
  async update(id, patch) {
    write(read().map((a) => (a.id === id ? { ...a, ...patch } : a)));
  },
  async remove(id) {
    write(read().filter((a) => a.id !== id));
  },
  async restore(apps) {
    const ids = new Set(apps.map((a) => a.id));
    write([...read().filter((a) => !ids.has(a.id)), ...apps]);
  },
  async reorder(order) {
    const pos = new Map(order.map((o) => [o.id, o.position]));
    write(read().map((a) => (pos.has(a.id) ? { ...a, position: pos.get(a.id)! } : a)));
  },
};
