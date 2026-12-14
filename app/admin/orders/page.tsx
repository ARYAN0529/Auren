import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";

async function OrdersTable() {
  await connection(); // per-request, never prerendered

  const supabase = await createClient();

  // RLS lets admins read every order. shipping_address is the snapshot saved at order time
  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id,total_amount,payment_status,order_status,created_at,shipping_address,order_items(quantity)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) return <p>Error: {error.message}</p>;
  if (!orders?.length) return <p>No orders yet.</p>;

  return (
    // overflow-x-auto: the table scrolls sideways on phones instead of breaking the page
    <div className="overflow-x-auto border bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th className="p-3">Order</th>
            <th className="p-3">Customer</th>
            <th className="p-3">Items</th>
            <th className="p-3">Total</th>
            <th className="p-3">Payment</th>
            <th className="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const addr = o.shipping_address as { full_name: string; city: string };
            const itemCount = o.order_items.reduce((s, i) => s + i.quantity, 0);

            return (
              <tr key={o.id} className="border-b last:border-0">
                <td className="p-3">
                  {/* Admins can open any order, the same page customers see */}
                  <Link href={`/orders/${o.id}`} className="font-medium underline">
                    #{o.id.slice(0, 8).toUpperCase()}
                  </Link>
                  <p className="text-xs text-neutral-500">
                    {new Date(o.created_at).toLocaleDateString("en-IN")}
                  </p>
                </td>
                <td className="p-3">
                  {addr.full_name}
                  <p className="text-xs text-neutral-500">{addr.city}</p>
                </td>
                <td className="p-3">{itemCount}</td>
                <td className="p-3">₹{Number(o.total_amount).toLocaleString("en-IN")}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 text-xs ${
                      o.payment_status === "paid"
                        ? "bg-green-100 text-green-800"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {o.payment_status}
                  </span>
                </td>
                <td className="p-3">
                  <OrderStatusSelect
                    orderId={o.id}
                    current={o.order_status}
                    locked={o.payment_status !== "paid"}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Orders</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <OrdersTable />
      </Suspense>
    </>
  );
}