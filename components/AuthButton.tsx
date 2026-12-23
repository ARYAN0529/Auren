"use client"; // uses browser-only things: useState, useEffect, Google login popup

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, ShoppingBag, Sparkles, User as UserIcon } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export default function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Sends the user to Google, then back to /auth/callback
  const login = () =>
    createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });

  const logout = async () => {
    setOpen(false);
    await createClient().auth.signOut();
  };

  if (!user) {
    return (
      <button
        type="button"
        onClick={login}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5D8] px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#1B1A18] transition-colors hover:border-[#1B1A18]/30 hover:bg-[#FAF5DC]"
      >
        <UserIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Login</span>
      </button>
    );
  }

  const fullName = (user.user_metadata.full_name as string | undefined) || "Account";
  const firstName = fullName.split(" ")[0];
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-full border border-[#EAE5D8] bg-[#FAF5DC]/60 py-1 pl-1 pr-2.5 text-xs font-medium text-[#1B1A18] transition-all hover:border-[#1B1A18]/25 hover:bg-[#FAF5DC]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
          {initial}
        </span>
        <span className="hidden max-w-[90px] truncate tracking-wide sm:inline">
          {firstName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink/55 transition-transform duration-200 ${open ? "rotate-180" : ""
            }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2.5 w-60 overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl ring-1 ring-black/5"
        >
          {/* Profile header */}
          <div className="flex items-center gap-3 rounded-xl bg-bg/60 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-white">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold normal-case tracking-normal text-ink">
                {fullName}
              </p>
              {user.email && (
                <p className="truncate text-[11px] normal-case tracking-normal text-muted">
                  {user.email}
                </p>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div className="my-1.5 space-y-0.5">
            <Link
              href="/cart"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium normal-case tracking-normal text-ink/80 transition-colors hover:bg-bg hover:text-ink"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-ink/55" strokeWidth={1.75} />
              <span>Shopping Bag</span>
            </Link>
            <Link
              href="/products?sort=new"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium normal-case tracking-normal text-ink/80 transition-colors hover:bg-bg hover:text-ink"
            >
              <Sparkles className="h-3.5 w-3.5 text-ink/55" strokeWidth={1.75} />
              <span>New Arrivals</span>
            </Link>
          </div>

          <div className="border-t border-ink/8 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium normal-case tracking-normal text-ink/75 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}