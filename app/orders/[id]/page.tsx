import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Progress steps shown to the customer (cancelled is handled separately)
const STEPS = [
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  // Marks this page as per-request, so it is never prerendered at build time
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  // RLS only returns this order if it belongs to the logged-in user
  const { data: order, error } = await supabase
    .from("orders")
    .select(
      "id,total_amount,payment_status,order_status,created_at,shipping_address,order_items(id,product_name,size,quantity,selling_price)"
    )
    .eq("id", id)
    .single();

  // Temporary: prints the real reason in the terminal (remove once it works)
  if (error) console.error("Order page error:", error);

  if (!order) notFound();

  const addr = order.shipping_address as {
    full_name: string;
    phone: string;
    address_line: string;
    city: string;
    state: string;
    pincode: string;
  };

  // How far along the tracker is (-1 = not started, e.g. pending)
  const current = STEPS.findIndex((s) => s.key === order.order_status);
  const cancelled = order.order_status === "cancelled";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl">
          {order.payment_status === "paid" ? "Thank you for your order!" : "Order details"}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Order #{order.id.slice(0, 8).toUpperCase()} ·{" "}
          {new Date(order.created_at).toLocaleDateString("en-IN")}
        </p>
      </div>

      {/* Payment + status */}
      <div className="flex flex-wrap gap-3 text-sm">
        <span className="bg-neutral-100 px-3 py-1">Payment: {order.payment_status}</span>
        <span className="bg-neutral-100 px-3 py-1">
          Status: {order.order_status.replaceAll("_", " ")}
        </span>
      </div>

      {/* Tracker */}
      {cancelled ? (
        <p className="text-red-600">This order was cancelled.</p>
      ) : (
        <ol className="grid grid-cols-1 gap-3 text-left text-xs sm:grid-cols-5 sm:gap-2 sm:text-center">
          {STEPS.map((s, i) => (
            <li key={s.key} className="flex items-center gap-3 sm:block">
              <div
                className={`h-2 w-2 shrink-0 rounded-full sm:mb-2 sm:h-1 sm:w-full sm:rounded-none ${
                  i <= current ? "bg-ink" : "bg-ink/15"
                }`}
              />
              <span className={i <= current ? "font-medium text-ink" : "text-ink/40"}>
                {s.label}
              </span>
            </li>
          ))}
        </ol>
      )}

      {/* Items */}
      <section>
        <h2 className="mb-3 border-b pb-2 font-medium">Items</h2>
        {order.order_items.map((it) => (
          <div key={it.id} className="flex justify-between py-2 text-sm">
            <span>
              {it.product_name} ({it.size}) × {it.quantity}
            </span>
            <span>₹{Number(it.selling_price) * it.quantity}</span>
          </div>
        ))}
        <div className="mt-2 flex justify-between border-t pt-3 font-medium">
          <span>Total</span>
          <span>₹{Number(order.total_amount)}</span>
        </div>
      </section>

      {/* Delivery address (the snapshot saved with the order) */}
      <section className="text-sm">
        <h2 className="mb-3 border-b pb-2 font-medium">Delivery address</h2>
        <p>{addr.full_name}</p>
        <p className="text-neutral-600">{addr.address_line}</p>
        <p className="text-neutral-600">
          {addr.city}, {addr.state} {addr.pincode}
        </p>
        <p className="text-neutral-600">Phone: {addr.phone}</p>
      </section>

      <Link href="/products" className="inline-block underline">
        Continue shopping
      </Link>
    </div>
  );
}

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      {/* Wine strip behind the transparent navbar */}
      <div className="h-20 bg-wine" />
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Suspense fallback={<p>Loading...</p>}>
          <OrderDetail params={params} />
        </Suspense>
      </div>
    </>
  );
}