"use client";

import { useEffect, useState, type FormEvent } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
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

const input =
  "w-full border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-black";
const label = "mb-2 block text-sm font-medium";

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
      theme: { color: "#722f37" },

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

  if (loading) return <p className="px-5 py-14 text-center">Loading...</p>;

  return (
    <main className="min-h-screen bg-[#F9F8F6] px-5 py-14 text-[#171717]">
      {/* Loads Razorpay's checkout popup script */}
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-xs uppercase tracking-[0.25em] text-neutral-500">
          AUREN / CHECKOUT
        </p>
        <h1 className="mb-10 mt-8 font-serif text-4xl sm:text-5xl">Shipping Details</h1>

        {/* SAVED ADDRESSES */}
        {addresses.length > 0 && (
          <section className="mb-8 space-y-3">
            {addresses.map((a) => (
              <label
                key={a.id}
                className={`flex cursor-pointer gap-4 border bg-white p-4 ${
                  selectedId === a.id ? "border-black" : "border-neutral-300"
                }`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={selectedId === a.id}
                  onChange={() => setSelectedId(a.id)}
                  className="mt-1"
                />
                <div className="text-sm">
                  <p className="font-medium">
                    {a.full_name}
                    {a.is_default && (
                      <span className="ml-2 bg-neutral-200 px-2 py-0.5 text-xs">Default</span>
                    )}
                  </p>
                  <p className="text-neutral-600">{a.address_line}</p>
                  <p className="text-neutral-600">
                    {a.city}, {a.state} {a.pincode}
                  </p>
                  <p className="text-neutral-600">Phone: {a.phone}</p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    handleDelete(a.id);
                  }}
                  className="ml-auto self-start text-xs text-red-600 underline"
                >
                  Delete
                </button>
              </label>
            ))}

            {!showForm && (
              <button onClick={() => setShowForm(true)} className="text-sm underline">
                + Add new address
              </button>
            )}
          </section>
        )}

        {/* NEW ADDRESS FORM */}
        {showForm && (
          <form onSubmit={handleSubmit} autoComplete="on" className="space-y-5">
            <h2 className="border-b border-neutral-200 pb-3 text-lg font-medium">
              New Address
            </h2>

            <div>
              <label htmlFor="name" className={label}>Full Name</label>
              <input id="name" name="name" autoComplete="name" required minLength={2}
                placeholder="Enter your full name" className={input} />
            </div>

            <div>
              <label htmlFor="phone" className={label}>Phone Number</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="numeric"
                placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" maxLength={10}
                required className={input} />
            </div>

            <div>
              <label htmlFor="address-line1" className={label}>Street Address</label>
              <input id="address-line1" name="address-line1" autoComplete="address-line1"
                placeholder="House number, street, area" required className={input} />
            </div>

            <div>
              <label htmlFor="address-line2" className={label}>
                Apartment, Floor, Landmark (Optional)
              </label>
              <input id="address-line2" name="address-line2" autoComplete="address-line2"
                placeholder="Apartment, floor, landmark" className={input} />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="city" className={label}>City</label>
                <input id="city" name="city" autoComplete="address-level2"
                  placeholder="Jaipur" required className={input} />
              </div>
              <div>
                <label htmlFor="state" className={label}>State</label>
                <input id="state" name="state" autoComplete="address-level1"
                  placeholder="Rajasthan" required className={input} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="pincode" className={label}>PIN Code</label>
                <input id="pincode" name="pincode" autoComplete="postal-code" inputMode="numeric"
                  placeholder="302001" pattern="[0-9]{6}" maxLength={6} required className={input} />
              </div>
              <div>
                <label htmlFor="country" className={label}>Country</label>
                <input id="country" defaultValue="India" readOnly
                  className={`${input} bg-neutral-100`} />
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={saving}
                className="flex-1 bg-[#171717] px-6 py-4 text-sm font-medium tracking-wider text-white hover:bg-neutral-800 disabled:opacity-50">
                {saving ? "SAVING..." : "SAVE ADDRESS"}
              </button>
              {addresses.length > 0 && (
                <button type="button" onClick={() => setShowForm(false)}
                  className="border border-neutral-300 px-6 py-4 text-sm">
                  CANCEL
                </button>
              )}
            </div>
          </form>
        )}

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {/* PAY: only when an address is selected, the form is closed and the cart has items */}
        {!showForm && (
          <button
            onClick={handlePay}
            disabled={!selectedId || items.length === 0 || paying}
            className="mt-6 w-full bg-[#171717] px-6 py-4 text-sm font-medium tracking-wider text-white hover:bg-neutral-800 disabled:opacity-50"
          >
            {items.length === 0
              ? "YOUR CART IS EMPTY"
              : paying
                ? "PROCESSING..."
                : `PAY ₹${total}`}
          </button>
        )}
      </div>
    </main>
  );
}