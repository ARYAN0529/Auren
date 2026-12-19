"use client"; // reads the Zustand store, so it must be a client component

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cartStore";

export default function CartCount() {
  const count = useCart((s) => s.items.reduce((sum, i) => sum + i.qty, 0));

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const displayCount = mounted ? count : 0;

  return (
    <Link
      href="/cart"
      className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/60 px-2.5 py-1 text-ink transition-colors hover:border-ink/40 hover:bg-white sm:px-3.5 sm:py-1.5"
    >
      <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>Cart</span>
      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
        {displayCount}
      </span>
    </Link>
  );
}