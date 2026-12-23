"use client";

import { useEffect, useState, type FormEvent } from "react";
import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dancing_Script } from "next/font/google";
import { Check, Lock, MapPin, Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  saveAddress,
  getAddresses,
  deleteAddress,
  type SavedAddress,
} from "@/app/actions/address";
import { createOrder, verifyPayment } from "@/app/actions/order";
import { useCart } from "@/lib/cartStore";

// Tells TypeScript that Razorpay's script adds window.Razorpay
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: any;
  }
}

const cursive = Dancing_Script({ subsets: ["latin"], weight: ["500", "600"] });

const input =
  "w-full rounded-xl border border-[#EAE5D8] bg-bg/35 px-4 py-3 text-sm text-ink placeholder:text-ink/35 outline-none transition focus:border-ink focus:bg-white";
const label = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/65";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clear } = useCart();

  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  // Display only. The real amount is calculated on the server
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  useEffect(() => {
    getAddresses().then((list) => {
      setAddresses(list);
      setSelectedId(list[0]?.id ?? null);
      setShowForm(list.length === 0);
      setLoading(false);
    });
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const result = await saveAddress(new FormData(e.currentTarget));
    if (!result.ok) {
      setSaving(false);
      return setError(result.error);
    }

    setAddresses(await getAddresses());
    setSelectedId(result.addressId);
    setShowForm(false);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this address?")) return;
    const result = await deleteAddress(id);
    if (!result.ok) return alert(result.error);

    const list = await getAddresses();
    setAddresses(list);
    if (selectedId === id) setSelectedId(list[0]?.id ?? null);
    setShowForm(list.length === 0);
  }

  async function handlePay() {
    if (!selectedId || items.length === 0) return;
    setPaying(true);
    setError("");

    // 1. Server builds the order from ids + sizes + qty (never from our prices)
    const res = await createOrder(
      selectedId,
      items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty }))
    );
    if (!res.ok) {
      setPaying(false);
      return setError(res.error);
    }

    // 2. Open the Razorpay popup
    const rzp = new window.Razorpay({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: res.amount,
      currency: "INR",
      name: "AUREN",
      order_id: res.razorpayOrderId,
      theme: { color: "#1B1A18" },

      // 3. Payment done: server verifies the signature before anything is marked paid
      handler: async (r: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        const v = await verifyPayment(
          res.orderId,
          r.razorpay_order_id,
          r.razorpay_payment_id,
          r.razorpay_signature
        );
        if (!v.ok) {
          setPaying(false);
          return setError(v.error);
        }
        clear(); // empty the cart
        router.push(`/orders/${res.orderId}`);
      },

      // Closed the popup without paying
      modal: { ondismiss: () => setPaying(false) },
    });

    rzp.on("payment.failed", () => {
      setPaying(false);
      setError("Payment failed. Please try again.");
    });
    rzp.open();
  }

  if (loading) {
    return (
      <main className="bg-bg px-4 py-14 text-center text-sm text-ink/45">
        Loading checkout…
      </main>
    );
  }

  return (
    <main className="bg-bg px-4 pb-12 pt-5 text-ink sm:px-8 sm:pt-6">
      {/* Loads Razorpay's checkout popup script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="mx-auto max-w-7xl">
        <h1 className={`${cursive.className} text-4xl font-semibold text-ink sm:text-5xl`}>
          Checkout
        </h1>

        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px] lg:gap-8">
          {/* ── Left: Shipping & Addresses ── */}
          <div className="space-y-6">
            {/* SAVED ADDRESSES */}
            {addresses.length > 0 && (
              <section className="rounded-2xl border border-[#EAE5D8] bg-white p-5 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-ink/60" strokeWidth={1.75} />
                    <h2 className="font-serif text-xl text-ink">Delivery Address</h2>
                  </div>
                  {!showForm && (
                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE5D8] bg-bg/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-ink transition-colors hover:border-ink/40 hover:bg-bg"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Add New
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {addresses.map((a) => {
                    const isSelected = selectedId === a.id;
                    return (
                      <label
                        key={a.id}
                        className={`relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all ${
                          isSelected
                            ? "border-ink bg-bg/45 shadow-xs"
                            : "border-[#EAE5D8] bg-white hover:border-ink/35"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={isSelected}
                          onChange={() => setSelectedId(a.id)}
                          className="sr-only"
                        />

                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  isSelected
                                    ? "border-ink bg-ink text-white"
                                    : "border-ink/25 bg-white"
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3" strokeWidth={2.5} />}
                              </span>
                              <p className="text-sm font-semibold text-ink">{a.full_name}</p>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                handleDelete(a.id);
                              }}
                              aria-label="Delete address"
                              className="rounded-lg p-1 text-ink/30 transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>

                          <p className="mt-2.5 text-xs leading-relaxed text-ink/70">
                            {a.address_line}
                          </p>
                          <p className="text-xs text-ink/70">
                            {a.city}, {a.state} — {a.pincode}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-ink/8 pt-2.5">
                          <p className="text-[11px] text-muted">{a.phone}</p>
                          {a.is_default && (
                            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink">
                              Default
                            </span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            )}

            {/* NEW ADDRESS FORM */}
            {showForm && (
              <form
                onSubmit={handleSubmit}
                autoComplete="on"
                className="space-y-4 rounded-2xl border border-[#EAE5D8] bg-white p-5 shadow-xs sm:p-7"
              >
                <div className="flex items-center justify-between border-b border-[#EAE5D8] pb-3.5">
                  <h2 className="font-serif text-xl text-ink">New Shipping Address</h2>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="text-xs font-medium text-muted underline underline-offset-4 hover:text-ink"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className={label}>
                      Full Name
                    </label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      required
                      minLength={2}
                      placeholder="Enter your full name"
                      className={input}
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className={label}>
                      Phone Number
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="numeric"
                      placeholder="10-digit mobile number"
                      pattern="[6-9][0-9]{9}"
                      maxLength={10}
                      required
                      className={input}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="address-line1" className={label}>
                    Street Address
                  </label>
                  <input
                    id="address-line1"
                    name="address-line1"
                    autoComplete="address-line1"
                    placeholder="House number, street, area"
                    required
                    className={input}
                  />
                </div>

                <div>
                  <label htmlFor="address-line2" className={label}>
                    Apartment, Floor, Landmark (Optional)
                  </label>
                  <input
                    id="address-line2"
                    name="address-line2"
                    autoComplete="address-line2"
                    placeholder="Apartment, floor, landmark"
                    className={input}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="city" className={label}>
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      autoComplete="address-level2"
                      placeholder="Jaipur"
                      required
                      className={input}
                    />
                  </div>
                  <div>
                    <label htmlFor="state" className={label}>
                      State
                    </label>
                    <input
                      id="state"
                      name="state"
                      autoComplete="address-level1"
                      placeholder="Rajasthan"
                      required
                      className={input}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pincode" className={label}>
                      PIN Code
                    </label>
                    <input
                      id="pincode"
                      name="pincode"
                      autoComplete="postal-code"
                      inputMode="numeric"
                      placeholder="302001"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      className={input}
                    />
                  </div>
                  <div>
                    <label htmlFor="country" className={label}>
                      Country
                    </label>
                    <input
                      id="country"
                      defaultValue="India"
                      readOnly
                      className={`${input} bg-bg/60 text-ink/60`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-full bg-accent px-6 py-3.5 text-xs font-medium uppercase tracking-widest text-white transition hover:bg-accent/90 disabled:opacity-50"
                  >
                    {saving ? "Saving…" : "Save & Use Address"}
                  </button>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="rounded-full border border-ink/20 px-6 py-3.5 text-xs font-medium uppercase tracking-widest text-ink transition hover:border-ink"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          {/* ── Right: Order Summary ── */}
          <aside className="rounded-2xl border border-[#EAE5D8] bg-white p-4 shadow-xs sm:p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-[#EAE5D8] pb-2.5">
              <h2 className="font-serif text-lg text-ink">Order Summary</h2>
              {items.length > 0 && (
                <span className="rounded-full bg-bg px-2.5 py-0.5 text-[11px] font-medium text-ink/70">
                  {items.reduce((s, i) => s + i.qty, 0)}{" "}
                  {items.reduce((s, i) => s + i.qty, 0) === 1 ? "item" : "items"}
                </span>
              )}
            </div>

            {items.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-ink/55">Your bag is currently empty.</p>
                <Link
                  href="/products"
                  className="mt-3 inline-block rounded-full border border-ink/20 px-5 py-2 text-xs font-medium uppercase tracking-wider text-ink hover:border-ink"
                >
                  Browse Shop
                </Link>
              </div>
            ) : (
              <>
                <ul className="divide-y divide-ink/8">
                  {items.map((item) => (
                    <li key={item.productId + item.size} className="flex items-center gap-3 py-2.5">
                      <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-ink/10 bg-bg">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-ink sm:text-sm">{item.name}</p>
                        <p className="mt-0.5 text-[10px] uppercase tracking-wider text-ink/45">
                          Size {item.size} · Qty {item.qty}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-ink sm:text-sm">
                        ₹{(item.price * item.qty).toLocaleString("en-IN")}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 space-y-1.5 border-t border-[#EAE5D8] pt-3 text-xs sm:text-sm">
                  <div className="flex justify-between text-ink/60">
                    <span>Subtotal</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-ink/60">
                    <span>Shipping</span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-ink">
                      Free
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#EAE5D8] pt-2.5 text-sm font-semibold text-ink sm:text-base">
                    <span>Total</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {!showForm ? (
                  <button
                    onClick={handlePay}
                    disabled={!selectedId || items.length === 0 || paying}
                    className="animate-btn-wave mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-medium uppercase tracking-widest text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>
                      {paying ? "Processing…" : `Pay ₹${total.toLocaleString("en-IN")}`}
                    </span>
                  </button>
                ) : (
                  <p className="mt-4 rounded-xl bg-bg px-3 py-2 text-center text-xs text-ink/60">
                    Save your shipping address to continue to payment.
                  </p>
                )}

                <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink/50">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-ink/60" strokeWidth={1.5} aria-hidden="true" />
                  <span>Encrypted checkout via Razorpay</span>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}