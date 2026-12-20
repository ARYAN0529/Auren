import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

async function ProductsTable() {
  await connection(); // per-request, never prerendered

  const supabase = await createClient();
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name,price,discount_price,is_active,images,categories(name),product_variants(stock)")
    .order("created_at", { ascending: false });

  if (error) return <p>Error: {error.message}</p>;
  if (!products?.length) return <p>No products yet.</p>;

  return (
    <div className="overflow-x-auto border bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
          <tr>
            <th className="p-3">Product</th>
            <th className="p-3">Category</th>
            <th className="p-3">Price</th>
            <th className="p-3">Stock</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories;
            const stock = p.product_variants.reduce((s, v) => s + v.stock, 0);

            return (
              <tr key={p.id} className="border-b last:border-0">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-10 shrink-0 bg-stone-200">
                      {p.images?.[0] && (
                        <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <span className="line-clamp-2 max-w-xs">{p.name}</span>
                  </div>
                </td>
                <td className="p-3">{cat?.name ?? "-"}</td>
                <td className="p-3">
                  ₹{Number(p.discount_price ?? p.price).toLocaleString("en-IN")}
                </td>
                <td className="p-3">{stock}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 text-xs ${
                      p.is_active ? "bg-green-100 text-green-800" : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="space-x-4 p-3 text-right">
                  <Link href={`/admin/products/${p.id}`} className="underline">Edit</Link>
                  <DeleteProductButton id={p.id} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Products</h1>
        <Link href="/admin/products/new" className="bg-black px-5 py-2 text-sm text-white">
          + Add product
        </Link>
      </div>
      <Suspense fallback={<p>Loading...</p>}>
        <ProductsTable />
      </Suspense>
    </>
  );
}