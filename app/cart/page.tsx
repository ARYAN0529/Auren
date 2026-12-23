"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Dancing_Script } from "next/font/google";
import { ArrowRight, Lock, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cartStore";

const cursive = Dancing_Script({ subsets: ["latin"], weight: ["500", "600"] });

const FREE_SHIPPING_MIN = 499;
const SHIPPING_FEE      = 99;
const fmt               = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function CartPage() {
  const items      = useCart((s) => s.items);
  const updateQty  = useCart((s) => s.updateQty);
  const removeItem = useCart((s) => s.removeItem);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping  = subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const total     = subtotal + shipping;

  return (
    <main className="bg-bg text-ink">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-5 sm:px-8 sm:pt-6">

        {/* Page title */}
        <h1 className={`${cursive.className} text-4xl font-semibold text-ink sm:text-5xl`}>
          Shopping Cart
        </h1>

        {!mounted ? (
          <div className="py-16 text-center text-sm text-ink/30">Loading…</div>
        ) : items.length === 0 ? (
          /* Empty state */
          <section className="flex flex-col items-center justify-center py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/60">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="font-serif text-3xl text-ink">Your bag is empty.</h2>
            <p className="mt-2 max-w-xs text-sm leading-6 text-ink/45">
              Explore our collection and discover something timeless.
            </p>
            <Link
              href="/products"
              className="mt-6 rounded-full bg-accent px-8 py-3 text-xs uppercase tracking-widest text-white transition hover:bg-accent/90"
            >
              Discover Collection
            </Link>
          </section>
        ) : (
          <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px] xl:gap-12">

            {/* ── Items ── */}
            <section className="space-y-0">
              {items.map((item) => (
                <article
                  key={item.productId + item.size}
                  className="grid grid-cols-[90px_1fr] gap-4 border-b border-ink/8 py-5 first:pt-2 sm:grid-cols-[120px_1fr_auto] sm:gap-6"
                >
                  {/* Image */}
                  <div className="aspect-[3/4] overflow-hidden rounded-xl border border-ink/10 bg-white">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex flex-col justify-between py-0.5">
                    <div>
                      <h2 className="font-serif text-lg leading-snug text-ink sm:text-xl">
                        {item.name}
                      </h2>
                      <p className="mt-1 text-xs uppercase tracking-wider text-ink/45">
                        Size: {item.size}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-ink">
                        {fmt(item.price)}
                      </p>
                    </div>

                    {/* Qty controls */}
                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex h-9 items-center rounded-lg border border-ink/15 bg-white overflow-hidden">
                        <button
                          aria-label="Decrease"
                          onClick={() => updateQty(item.productId, item.size, item.qty - 1)}
                          className="h-full w-9 text-sm transition hover:bg-ink hover:text-white"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-xs font-medium">{item.qty}</span>
                        <button
                          aria-label="Increase"
                          onClick={() => updateQty(item.productId, item.size, item.qty + 1)}
                          className="h-full w-9 text-sm transition hover:bg-ink hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId, item.size)}
                        className="text-[10px] uppercase tracking-widest text-ink/35 underline underline-offset-4 transition hover:text-ink"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:block sm:pt-2">
                    <span className="text-xs text-ink/35 sm:hidden">Total</span>
                    <p className="text-sm font-semibold text-ink">
                      {fmt(item.price * item.qty)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            {/* ── Summary ── */}
            <aside className="lg:sticky lg:top-24">
              <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
                <h2 className="font-serif text-2xl text-ink">Order Summary</h2>

                <div className="mt-5 space-y-3 border-b border-ink/8 pb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-ink/55">Subtotal</span>
                    <span className="font-medium">{fmt(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink/55">Shipping</span>
                    <span className="font-medium">
                      {shipping === 0 ? "Free" : fmt(shipping)}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="rounded-lg bg-bg px-3 py-2 text-xs text-ink/60">
                      Add {fmt(FREE_SHIPPING_MIN - subtotal)} more for free shipping.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <span className="text-sm font-medium text-ink">Total</span>
                  <span className="text-xl font-semibold text-ink">{fmt(total)}</span>
                </div>
                <p className="mt-1 text-[11px] text-ink/40">Inclusive of applicable taxes.</p>

                <Link
                  href="/checkout"
                  className="animate-btn-wave group mt-5 flex w-full items-center justify-between rounded-xl bg-ink px-6 py-3.5 text-white shadow-sm transition-opacity duration-200 hover:opacity-95"
                >
                  <span className="text-xs font-medium uppercase tracking-widest">
                    Proceed to Checkout
                  </span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/products"
                  className="mt-2.5 flex w-full items-center justify-center rounded-xl border border-ink/15 py-3 text-xs font-medium uppercase tracking-widest text-ink/65 transition hover:border-ink hover:text-ink"
                >
                  Continue Shopping
                </Link>
              </div>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-widest text-ink/40">
                <Lock className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                <span>Secure checkout</span>
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
