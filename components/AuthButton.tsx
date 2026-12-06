"use client"; // uses browser-only things: useState, useEffect, Google login popup

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // created inside the effect = only runs in the browser, never during prerender
    const supabase = createClient();

    // Check who's logged in when the page loads
    supabase.auth.getUser().then(({ data }) => setUser(data.user));

    // Updates the navbar instantly on login/logout
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null)
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  // Sends the user to Google, then back to /auth/callback
  const login = () =>
    createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });

  const logout = () => createClient().auth.signOut();

  // navbar is white, so hover fades to gray (white/60 would disappear)
  const style = "transition-colors hover:text-black/50";

  if (!user)
    return (
      <button onClick={login} className={style}>
        Login
      </button>
    );

  return (
    <button onClick={logout} className={style}>
      {user.user_metadata.full_name?.split(" ")[0]} · Logout
    </button>
  );
}