"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dashboard } from "@/components/Dashboard";
import { Toaster } from "@/components/Toaster";
import { getSupabase, supabaseEnabled } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(!supabaseEnabled);

  useEffect(() => {
    if (!supabaseEnabled) return;
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => (data.session ? setReady(true) : router.replace("/login")));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      if (!session) router.replace("/login");
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  if (!ready) return <div className="grid min-h-dvh place-items-center text-muted">Loading…</div>;

  return (
    <Toaster>
      <Dashboard onSignOut={supabaseEnabled ? () => getSupabase().auth.signOut() : undefined} />
    </Toaster>
  );
}
