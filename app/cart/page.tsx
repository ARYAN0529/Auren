"use client"; // reads the Zustand store (localStorage), so it must be a client component

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cartStore";

export default function CartPage() {
  const items = useCart((s) => s.items);
  const updateQty = useCart((s) => s.updateQty);
  const removeItem = useCart((s) => s.removeItem);

  // wait for the browser before rendering, so server/client HTML match
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // total = price x qty for every line
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <>
      {/* wine strip behind the transparent navbar */}
      <div className="h-20 bg-wine" />

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="font-serif text-4xl tracking-tight">Your Cart</h1>

        {!mounted ? (
          <p className="mt-8">Loading...</p>
        ) : items.length === 0 ? (
          <div className="mt-8">
            <p className="text-gray-600">Your cart is empty.</p>
            <Link href="/products" className="mt-4 inline-block underline">
              Continue shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="mt-8 divide-y">
              {items.map((item) => (
                // same product in two sizes = two lines, so the key uses both
                <li key={item.productId + item.size} className="flex gap-4 py-6">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-28 w-24 rounded-xl bg-stone-100 object-cover"
                  />

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">Size: {item.size}</p>
                    </div>

                    {/* qty controls: minus below 1 removes the line (handled in the store) */}
                    <div className="flex items-center gap-3 text-sm">
                      <button
                        onClick={() => updateQty(item.productId, item.size, item.qty - 1)}
                        className="h-8 w-8 rounded-full border hover:border-black"
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.productId, item.size, item.qty + 1)}
                        className="h-8 w-8 rounded-full border hover:border-black"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.productId, item.size)}
                        className="ml-4 text-gray-500 underline hover:text-black"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* line total */}
                  <p className="font-medium">₹{item.price * item.qty}</p>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex items-center justify-between border-t pt-6 text-lg font-medium">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
          </>
        )}
      </div>
    </>
  );
}