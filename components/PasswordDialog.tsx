"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Modal } from "./Modal";
import { getSupabase } from "@/lib/supabase";

/** Lets a signed-in user set or change their password, so future sign-ins need no email. */
export function PasswordDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await getSupabase().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    setPassword("");
    onDone();
  };

  return (
    <Modal open={open} onClose={onClose} label="Set password" className="sm:max-w-sm">
      <form onSubmit={submit} className="space-y-4 p-6">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight">Set a password</h2>
          <p className="mt-1 text-sm text-muted">Then sign in with email + password on any device, with no email link needed.</p>
        </div>
        <input
          type="password"
          required
          minLength={6}
          autoFocus
          autoComplete="new-password"
          placeholder="New password (6+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-line/10 bg-line/[0.04] px-4 py-3 text-sm outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/15"
        />
        {error && <p className="text-sm text-rose-500">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-muted hover:bg-line/10">Cancel</button>
          <motion.button whileTap={{ scale: 0.96 }} disabled={busy} className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? "Saving…" : "Save password"}
          </motion.button>
        </div>
      </form>
    </Modal>
  );
}
