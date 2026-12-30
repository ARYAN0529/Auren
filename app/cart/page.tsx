"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Dancing_Script } from "next/font/google";
import { ArrowRight, ChevronDown, Lock, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cartStore";

const cursive = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"] });

const FREE_SHIPPING_MIN = 499;
const SHIPPING_FEE = 99;
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function CartPage() {
  const items = useCart((s) => s.items);
  const updateQty = useCart((s) => s.updateQty);
  const updateSize = useCart((s) => s.updateSize);
  const removeItem = useCart((s) => s.removeItem);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const itemCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  return (
    <main className="bg-bg text-ink">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-8 sm:pt-6">
        {/* Page title */}
        <div className="flex items-baseline justify-between gap-4 border-b border-[#EAE5D8] pb-4">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Shopping{" "}
            <span className={`${cursive.className} text-[#9E2A2B]`}>bag.</span>
          </h1>
          {mounted && itemCount > 0 && (
            <span className="rounded-full border border-[#E5D4CC] bg-[#F5EAE4] px-3.5 py-1 text-xs font-medium text-[#5A3D35]">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          )}
        </div>

        {!mounted ? (
          <div className="py-16 text-center text-sm text-muted">Loading…</div>
        ) : items.length === 0 ? (
          /* Empty state */
          <section className="mx-auto my-10 flex max-w-md flex-col items-center rounded-2xl border border-[#EAE5D8] bg-[#FDFDFC] px-6 py-12 text-center shadow-xs">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#EAE5D8] bg-bg text-ink/70">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-ink sm:text-3xl">
              Your bag is empty
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
              Explore our collection and discover timeless essentials.
            </p>
            <Link
              href="/products"
              className="animate-btn-wave mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-xs font-medium uppercase tracking-widest text-white shadow-sm transition-opacity hover:opacity-95"
            >
              <span>Discover Collection</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_400px] lg:gap-8">
            {/* ── Items ── */}
            <section className="space-y-3">
              {items.map((item, idx) => (
                <article
                  key={`${item.productId}-${idx}`}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#EAE5D8] bg-[#FDFDFC] p-3 shadow-xs sm:gap-5 sm:p-4"
                >
                  {/* Image */}
                  <Link
                    href={`/products/${item.productId}`}
                    className="h-28 w-21 shrink-0 self-start overflow-hidden rounded-xl border border-[#EAE5D8] bg-bg sm:h-36 sm:w-27"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-top transition-transform duration-300 hover:scale-105"
                      />
                    )}
                  </Link>

                  {/* Info */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productId}`}
                          className="line-clamp-2 block font-serif text-base font-medium leading-snug text-ink transition-colors hover:text-ink/75 sm:text-xl"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted">
                          <div className="relative inline-flex h-8 items-center rounded-full border border-[#D7E0D1] bg-[#EDF2EA] pl-3.5 text-xs font-medium text-[#2F3B2B] transition-colors focus-within:border-[#87977A] hover:border-[#87977A]">
                            <span className="pointer-events-none text-[11px] uppercase tracking-wider text-[#5A6754]">
                              Size
                            </span>
                            <select
                              aria-label={`Change size for ${item.name}`}
                              value={item.size}
                              onChange={(e) =>
                                updateSize(item.productId, item.size, e.target.value)
                              }
                              className="h-full cursor-pointer appearance-none bg-transparent pl-2 pr-7 font-semibold uppercase tracking-wider text-[#252E22] outline-none"
                            >
                              {(SIZES.includes(item.size) ? SIZES : [item.size, ...SIZES]).map(
                                (sz) => (
                                  <option key={sz} value={sz}>
                                    {sz}
                                  </option>
                                )
                              )}
                            </select>
                            <ChevronDown
                              className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[#5A6754]"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </div>
                          <span>{fmt(item.price)} each</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-lg p-1.5 text-ink/35 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>

                    {/* Qty controls + line total */}
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="inline-flex h-8 items-center rounded-full border border-[#EAE5D8] bg-bg/60 p-0.5">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(item.productId, item.size, item.qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-white hover:text-ink"
                        >
                          <Minus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-ink">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQty(item.productId, item.size, item.qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-white hover:text-ink"
                        >
                          <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      <p className="text-sm font-semibold text-ink sm:text-base">
                        {fmt(item.price * item.qty)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            {/* ── Summary ── */}
            <aside className="rounded-2xl border border-[#EAE5D8] bg-gradient-to-b from-[#FDFDFC] to-[#F9F4EC] p-5 shadow-xs sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-[#EAE5D8] pb-3.5">
                <h2 className="font-serif text-xl font-medium text-ink sm:text-2xl">
                  Order Summary
                </h2>
                <span className="rounded-full border border-[#E5D4CC] bg-[#F5EAE4] px-2.5 py-0.5 text-[11px] font-medium text-[#5A3D35]">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="mt-4 space-y-2.5 border-b border-[#EAE5D8] pb-4 text-sm">
                <div className="flex justify-between text-ink/70">
                  <span>Subtotal</span>
                  <span className="font-medium text-ink">{fmt(subtotal)}</span>
                </div>
                <div className="flex justify-between text-ink/70">
                  <span>Shipping</span>
                  {shipping === 0 ? (
                    <span className={`${cursive.className} text-lg font-semibold text-[#3B5E47]`}>
                      Free
                    </span>
                  ) : (
                    <span className="font-medium text-ink">{fmt(shipping)}</span>
                  )}
                </div>
                {shipping > 0 && (
                  <p className="rounded-xl border border-[#EADBC8] bg-[#F6EFE6] px-3 py-2 text-xs text-[#5B4938]">
                    Add {fmt(FREE_SHIPPING_MIN - subtotal)} more for complimentary shipping.
                  </p>
                )}
              </div>

              <div className="flex items-baseline justify-between pt-4">
                <div>
                  <span className="text-base font-semibold text-ink">Total</span>
                  <p className="text-[11px] text-muted">Inclusive of all taxes</p>
                </div>
                <span className="text-2xl font-semibold tracking-tight text-ink">
                  {fmt(total)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="animate-btn-wave group mt-5 flex w-full items-center justify-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-xs font-medium uppercase tracking-widest text-white shadow-sm transition-opacity hover:opacity-95"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Proceed to Checkout</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/products"
                className="mt-2.5 flex w-full items-center justify-center rounded-full border border-[#EAE5D8] bg-white py-3 text-xs font-medium uppercase tracking-widest text-ink/75 transition-colors hover:border-ink/40 hover:bg-bg"
              >
                Continue Shopping
              </Link>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>Encrypted checkout · 7-day easy returns</span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
