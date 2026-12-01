import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SizePicker from "@/components/SizePicker";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  // One query: the product + its sizes (product_variants) together
  const { data: p } = await supabase
    .from("products")
    .select("id,name,description,price,discount_price,images,product_variants(id,size,stock)")
    .eq("id", id)
    .single();

  // Bad id or inactive product -> 404 page
  if (!p) notFound();

  // Sort sizes S, M, L, XL (the DB returns them in random order)
  const variants = [...p.product_variants].sort(
    (a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)
  );

  return (
    <div className="grid gap-10 md:grid-cols-2">
      {/* Image (grey box if the product has none) */}
      <div className="aspect-[3/4] bg-stone-200">
        {p.images[0] && (
          <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
        )}
      </div>

      <div>
        <h1 className="font-serif text-3xl">{p.name}</h1>

        <p className="mt-4 text-xl">
          ₹{p.discount_price ?? p.price}
          {p.discount_price && (
            <span className="ml-3 text-base text-gray-400 line-through">₹{p.price}</span>
          )}
        </p>

        {p.description && <p className="mt-6 text-gray-700">{p.description}</p>}

        <SizePicker variants={variants} />
      </div>
    </div>
  );
} 

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      {/* Wine strip behind the transparent navbar so the white text stays readable */}
      <div className="h-20 bg-wine" />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Suspense fallback={<p>Loading...</p>}>
          <ProductDetail params={params} />
        </Suspense>
      </div>
    </>
  );
}