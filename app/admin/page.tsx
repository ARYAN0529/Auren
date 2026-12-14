import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";


//Fetches statistics from Supabase and displays them. live 
async function Stats() {
  await connection(); // per-request: never prerendered

  const supabase = await createClient();

  const [orders, products, paid] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("total_amount").eq("payment_status", "paid"),
  ]);

  const revenue = (paid.data ?? []).reduce((s, o) => s + Number(o.total_amount), 0);

  const stats = [
    { label: "Total orders", value: orders.count ?? 0 },
    { label: "Paid orders", value: paid.data?.length ?? 0 },
    { label: "Revenue", value: `₹${revenue.toLocaleString("en-IN")}` },
    { label: "Products", value: products.count ?? 0 },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="border bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-neutral-500">{s.label}</p>
          <p className="mt-2 text-2xl font-semibold">{s.value}</p>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Stats />
    </Suspense>
  );
}