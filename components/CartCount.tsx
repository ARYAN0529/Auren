"use client"; // reads the Zustand store, so it must be a client component

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cartStore";


// mounted meanig react component loaded or not

export default function CartCount() {
  // total items = sum of all qty (2 shirts + 1 jeans = 3)
  const count = useCart((s) => s.items.reduce((sum, i) => sum + i.qty, 0));

  // the server renders without localStorage, so show 0 until the browser mounts
  // otherwise React complains about a server/client mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Link href="/cart" className="text-black transition-colors hover:text-black/50">
      Cart ({mounted ? count : 0})  
    </Link>
  );
}