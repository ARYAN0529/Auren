"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Dancing_Script } from "next/font/google"; // loads the cursive font from Google, self-hosted by Next
import { useCart } from "@/lib/cartStore";

// cursive font, used only for the page title
const cursive = Dancing_Script({ subsets: ["latin"], weight: ["500", "600"] });

// Shipping configuration
const FREE_SHIPPING_MIN = 499;
const SHIPPING_FEE = 99;

// Indian currency formatting
const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

export default function CartPage() {
  const items = useCart((s) => s.items);
  const updateQty = useCart((s) => s.updateQty);
  const removeItem = useCart((s) => s.removeItem);

  // Prevent hydration mismatch (localStorage only exists in the browser)
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Price calculations
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

  const total = subtotal + shipping;

  return (
    <main className="min-h-screen bg-[#F9F8F6] text-[#171717]">
      {/* Navbar Spacer */}
      <div className="h-20 bg-[#171717]" />

      {/* pt-6 / lg:pt-8: smaller top gap so the title sits higher */}
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-6 sm:px-10 lg:px-16 lg:pt-8">
        {/* Page Heading: cursive.className applies the script font */}
        <h1 className={`${cursive.className}  text-5xl font-semibold sm:text-6xl`}>
          Shopping Cart
        </h1>

        {!mounted ? (
          /* Loading */
          <div className="py-24 text-center text-sm text-[#888]">Loading...</div>
        ) : items.length === 0 ? (
          /* Empty Cart (top line removed) */
          <section className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <h2 className="font-serif text-3xl sm:text-4xl">Your bag is empty.</h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-[#888]">
              Explore our collection and discover something timeless.
            </p>

            <Link
              href="/products"
              className="mt-9 bg-[#171717] px-10 py-4 text-[11px] uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#444]"
            >
              Discover Collection
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_370px] xl:gap-24">
            {/* Cart Items (top line removed) */}
            <section>
              {items.map((item) => (
                // same product in two sizes = two lines, so the key uses both
                <article
                  key={item.productId + item.size}
                  className="grid grid-cols-[120px_1fr] gap-5 border-b border-black/10 py-7 sm:grid-cols-[180px_1fr_auto] sm:gap-8 sm:py-9"
                >
                  {/* Product Image (grey box if the image is missing) */}
                  <div className="aspect-[3/4] overflow-hidden bg-[#EFEEEB]">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    )}
                  </div>

                  {/* Product Information */}
                  <div className="flex min-w-0 flex-col justify-between py-1">
                    <div>
                      <h2 className="font-serif text-xl leading-snug sm:text-2xl">
                        {item.name}
                      </h2>

                      <p className="mt-3 text-xs text-[#888]">Size: {item.size}</p>

                      <p className="mt-4 text-sm font-medium">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    {/* Quantity Controls (going below 1 removes the line, handled in the store) */}
                    <div className="mt-8 flex items-center gap-5">
                      <div className="flex h-9 items-center border border-black/15">
                        <button
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQty(item.productId, item.size, item.qty - 1)
                          }
                          className="h-full w-9 text-sm transition-colors hover:bg-black hover:text-white"
                        >
                          −
                        </button>

                        <span className="w-8 text-center text-xs">{item.qty}</span>

                        <button
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQty(item.productId, item.size, item.qty + 1)
                          }
                          className="h-full w-9 text-sm transition-colors hover:bg-black hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <button
                        aria-label={`Remove ${item.name}, size ${item.size}`}
                        onClick={() => removeItem(item.productId, item.size)}
                        className="text-[10px] uppercase tracking-[0.15em] text-[#888] underline underline-offset-4 transition-colors hover:text-black"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Product Total */}
                  <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:block sm:pt-2">
                    <span className="text-xs text-[#888] sm:hidden">Total</span>

                    <p className="text-sm font-medium">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            {/* Order Summary: sticky so it stays visible on long carts */}
            <aside className="lg:sticky lg:top-28">
              <div className="border border-black/10 bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl">Order Summary</h2>

                {/* Price Breakdown */}
                <div className="mt-9 space-y-5 border-b border-black/10 pb-7">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#888]">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#888]">Shipping</span>
                    <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                  </div>

                  {/* How much more is needed for free shipping */}
                  {shipping > 0 && (
                    <p className="text-xs leading-5 text-[#888]">
                      Add {formatPrice(FREE_SHIPPING_MIN - subtotal)} more for free
                      shipping.
                    </p>
                  )}
                </div>

                {/* Grand Total */}
                <div className="flex items-center justify-between pt-6">
                  <span className="text-sm font-medium">Total</span>
                  <span className="text-xl font-medium">{formatPrice(total)}</span>
                </div>

                <p className="mt-2 text-[11px] text-[#999]">
                  Inclusive of applicable taxes.
                </p>

                {/* Checkout Button */}
                <Link
                  href="/checkout"
                  className="group mt-9 flex w-full items-center justify-between bg-[#171717] px-6 py-5 text-white transition-colors duration-300 hover:bg-[#383838]"
                >
                  <span className="text-[11px] uppercase tracking-[0.2em]">
                    Proceed to Checkout
                  </span>

                  <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </div>

              <p className="mt-5 text-center text-[10px] tracking-wide text-[#999]">
                Secure checkout
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}