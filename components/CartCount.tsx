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
      className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-black"
    >
      <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      <span>Bag ({displayCount})</span>
    </Link>
  );
}