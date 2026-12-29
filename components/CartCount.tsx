"use client"; // reads the Zustand store, so it must be a client component

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cartStore";

export default function CartCount() {
  const count = useCart((s) => s.items.reduce((sum, i) => sum + i.qty, 0));

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const displayCount = mounted ? count : 0;

  return (
    <Link
      href="/cart"
      aria-label={`Cart (${displayCount})`}
      title={`Cart (${displayCount})`}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-bg"
    >
      <ShoppingCart className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold leading-none text-white">
        {displayCount}
      </span>
    </Link>
  );
}