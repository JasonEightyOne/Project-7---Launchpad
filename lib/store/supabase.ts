import type { AppItem } from "@/lib/types";
import { getSupabase } from "@/lib/supabase";
import type { AppStore } from "./index";

const T = "apps";

async function uid() {
  const { data } = await getSupabase().auth.getUser();
  if (!data.user) throw new Error("Not signed in");
  return data.user.id;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export const supabaseStore: AppStore = {
  async list() {
    return check(await getSupabase().from(T).select("*").order("position")) as AppItem[];
  },
  async create(app, position) {
    const row = { ...app, position, user_id: await uid() };
    return check(await getSupabase().from(T).insert(row).select().single()) as AppItem;
  },
  async update(id, patch) {
    check(await getSupabase().from(T).update(patch).eq("id", id));
  },
  async remove(id) {
    check(await getSupabase().from(T).delete().eq("id", id));
  },
  async restore(apps) {
    const user_id = await uid();
    check(await getSupabase().from(T).upsert(apps.map((a) => ({ ...a, user_id }))));
  },
  async reorder(order) {
    await Promise.all(order.map((o) => getSupabase().from(T).update({ position: o.position }).eq("id", o.id)));
  },
};
