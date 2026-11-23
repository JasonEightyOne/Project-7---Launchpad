"use client";

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { Background } from "@/components/Background";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabaseEnabled) {
      router.replace("/");
      return;
    }
    getSupabase().auth.getSession().then(({ data }) => data.session && router.replace("/"));
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    const { error } = await getSupabase().auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    if (error) {
      setError(error.message);
      setState("error");
    } else setState("sent");
  };

  return (
    <main className="relative grid min-h-dvh place-items-center px-4">
      <Background />
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass w-full max-w-sm rounded-[32px] p-8 text-center shadow-2xl">
        <motion.div className="mx-auto mb-5 w-fit" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <AppIcon seed="launchpad-brand" name="Launchpad" style="grid" glyph="🚀" size={80} live className="drop-shadow-2xl" />
        </motion.div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Launchpad</h1>
        <p className="mt-1 text-sm text-muted">All your apps, one beautiful home.</p>

        {state === "sent" ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-8 rounded-2xl bg-emerald-500/10 p-4 text-sm">
            <Mail className="mx-auto mb-2 text-emerald-500" />
            Check <b>{email}</b> for a sign-in link.
          </motion.div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-3">
            <input
              type="email"
              required
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-line/10 bg-line/[0.04] px-4 py-3 text-sm outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/15"
            />
            <motion.button whileTap={{ scale: 0.97 }} disabled={state === "sending"} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 disabled:opacity-60">
              {state === "sending" ? "Sending…" : "Email me a magic link"}
            </motion.button>
            {state === "error" && <p className="text-sm text-rose-500">{error}</p>}
          </form>
        )}
      </motion.div>
    </main>
  );
}
