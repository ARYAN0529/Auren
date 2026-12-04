import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SizePicker from "@/components/SizePicker";
import ProductGallery from "@/components/ProductGallery"; // client component: thumbnails + main image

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
    // items-start: the text column doesn't stretch to the image height
    // 1.1fr / 1fr: image side slightly wider than the text side
    <div className="grid items-start gap-10 md:grid-cols-[1.1fr_1fr] lg:gap-16">
      {/* sticky: gallery stays in view while the right side scrolls */}
      <div className="md:sticky md:top-28">
        <ProductGallery images={p.images ?? []} name={p.name} />
      </div>

      {/* Right: product info */}
      <div>
        <h1 className="font-serif text-4xl tracking-tight">{p.name}</h1>

        <p className="mt-4 flex items-baseline gap-3 text-2xl font-medium">
          ₹{p.discount_price ?? p.price}
          {p.discount_price && (
            <span className="text-base font-normal text-gray-400 line-through">₹{p.price}</span>
          )}
        </p>

        {p.description && (
          <p className="mt-5 leading-relaxed text-gray-600">{p.description}</p>
        )}

        {/* product prop: the cart needs these, and SizePicker can't read Supabase itself */}
        <div className="mt-8">
          <SizePicker
            variants={variants}
            product={{
              id: p.id,
              name: p.name,
              price: p.discount_price ?? p.price, // final price, discount applied
              image: p.images?.[0] ?? "",
            }}
          />
        </div>

        {/* Static perks as a soft card, so no client code needed */}
        <ul className="mt-8 space-y-3 rounded-2xl bg-stone-50 p-5 text-sm text-gray-700">
          <li>✓ Free Shipping</li>
          <li>✓ 7 Days Return</li>
        </ul>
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