"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/AppIcon";
import { Background } from "@/components/Background";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

type Mode = "signin" | "signup" | "link";

const TABS: { id: Mode; label: string }[] = [
  { id: "signin", label: "Sign in" },
  { id: "signup", label: "Create account" },
  { id: "link", label: "Email link" },
];

function friendly(message: string) {
  if (/rate limit/i.test(message)) return "Too many emails were sent recently. Use your password, or try the email link again in about an hour.";
  if (/invalid login credentials/i.test(message)) return "Wrong email or password. No password yet? Sign in once with an email link, then set one from the ⋮ menu.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email first (check your inbox), or turn off “Confirm email” in Supabase.";
  return message;
}

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabaseEnabled) {
      router.replace("/");
      return;
    }
    getSupabase().auth.getSession().then(({ data }) => data.session && router.replace("/"));
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const auth = getSupabase().auth;
    try {
      if (mode === "signin") {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/");
      } else if (mode === "signup") {
        // Preferred: create a pre-confirmed account on the server (no email is sent).
        const res = await fetch("/api/signup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (res.ok) {
          const { error } = await auth.signInWithPassword({ email, password });
          if (error) throw error;
          router.replace("/");
          return;
        }
        if (res.status !== 501) {
          const { error } = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(error || "Could not create the account.");
        }
        // Fallback when the server has no admin key: regular sign-up.
        const { data, error } = await auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (data.session) router.replace("/");
        else if (data.user && data.user.identities?.length === 0)
          setError("This email already has an account. Use the Sign in tab.");
        else setNotice(`Almost done: confirm the email we sent to ${email}, then sign in.`);
      } else {
        const { error } = await auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setNotice(`Check ${email} for a sign-in link.`);
      }
    } catch (err) {
      setError(friendly(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  };

  const input =
    "w-full rounded-xl border border-line/10 bg-line/[0.04] px-4 py-3 text-sm outline-none focus:border-accent/60 focus:ring-4 focus:ring-accent/15";

  return (
    <main className="relative grid min-h-dvh place-items-center px-4">
      <Background />
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="glass w-full max-w-sm rounded-[32px] p-8 text-center shadow-2xl">
        <motion.div className="mx-auto mb-5 w-fit" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <AppIcon seed="launchpad-brand" name="Launchpad" style="grid" glyph="🚀" size={80} live className="drop-shadow-2xl" />
        </motion.div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Launchpad</h1>
        <p className="mt-1 text-sm text-muted">All your apps, one beautiful home.</p>

        <div className="mt-7 grid grid-cols-3 gap-1 rounded-xl bg-line/[0.06] p-1 text-xs font-semibold">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setMode(t.id); setError(""); setNotice(""); }}
              className={`relative rounded-lg py-2 transition-colors ${mode === t.id ? "text-white" : "text-muted hover:text-ink"}`}
            >
              {mode === t.id && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3 text-left">
          <input type="email" required autoFocus autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          <AnimatePresence initial={false}>
            {mode !== "link" && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative overflow-hidden">
                <input
                  type={show ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder={mode === "signup" ? "Choose a password (6+ characters)" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${input} pr-11`}
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button whileTap={{ scale: 0.97 }} disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 disabled:opacity-60">
            {busy ? "One moment…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Email me a sign-in link"}
          </motion.button>
          {mode === "link" && <p className="text-center text-xs text-muted">Uses one email each time. Free Supabase only sends a few per hour, so passwords are easier.</p>}
          {error && <p className="text-center text-sm text-rose-500">{error}</p>}
          {notice && (
            <motion.p initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-center text-sm">
              <Mail size={16} className="shrink-0 text-emerald-500" /> {notice}
            </motion.p>
          )}
        </form>
      </motion.div>
    </main>
  );
}
