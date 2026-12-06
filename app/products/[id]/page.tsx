import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server"; // marks a component as per-request
import { createClient } from "@/lib/supabase/server";
import SizePicker from "@/components/SizePicker";
import ProductGallery from "@/components/ProductGallery";
import Link from "next/link";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection(); // FIRST line: fixes the blocking-prerender-current-time error

  const { id } = await params;
  const supabase = await createClient();

  const { data: p } = await supabase
    .from("products")
    .select("id,name,description,price,discount_price,images,product_variants(id,size,stock)")
    .eq("id", id)
    .single();

  if (!p) notFound();

  const variants = [...p.product_variants].sort(
    (a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)
  );

  const finalPrice = p.discount_price ?? p.price;
  const discountPct = p.discount_price
    ? Math.round(((p.price - p.discount_price) / p.price) * 100)
    : null;

  return (
    <div className="grid items-start gap-8 md:grid-cols-[1.1fr_1fr] lg:gap-20">
      {/* Gallery — sticky on desktop */}
      <div className="md:sticky md:top-28">
        <ProductGallery images={p.images ?? []} name={p.name} />
      </div>

      {/* Info panel */}
      <div className="flex flex-col">
        {/* Breadcrumb */}
        <nav className="mb-5 flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink/35">
          <Link href="/products" className="transition-colors hover:text-ink">
            Shop
          </Link>
          <span>/</span>
          <span className="text-ink/60">{p.name}</span>
        </nav>

        {/* Name */}
        <h1 className="font-serif text-4xl leading-tight tracking-tight text-ink lg:text-5xl">
          {p.name}
        </h1>

        {/* Price row */}
        <div className="mt-5 flex items-baseline gap-3">
          <span className="text-2xl font-semibold text-ink">
            ₹{finalPrice.toLocaleString("en-IN")}
          </span>
          {p.discount_price && (
            <>
              <span className="text-base text-ink/35 line-through">
                ₹{p.price.toLocaleString("en-IN")}
              </span>
              <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                {discountPct}% off
              </span>
            </>
          )}
        </div>

        {/* Divider */}
        <div className="mt-6 h-px bg-ink/8" />

        {/* Description */}
        {p.description && (
          <p className="mt-6 text-sm leading-relaxed text-ink/55">{p.description}</p>
        )}

        {/* Size picker + add to cart */}
        <div className="mt-8">
          <SizePicker
            variants={variants}
            product={{
              id: p.id,
              name: p.name,
              price: finalPrice,
              image: p.images?.[0] ?? "",
            }}
          />
        </div>

        {/* Perks */}
        <div className="mt-8 grid grid-cols-2 gap-3">
          {[
            { icon: "🚚", label: "Free Shipping" },
            { icon: "↩️", label: "7-Day Returns" },
            { icon: "✅", label: "Genuine Product" },
            { icon: "🔒", label: "Secure Checkout" },
          ].map(({ icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2.5 rounded-xl border border-ink/8 bg-white px-4 py-3 text-xs text-ink/60"
            >
              <span>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <div className="h-20 bg-bg" />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-ink/40">
              Loading…
            </div>
          }
        >
          <ProductDetail params={params} />
        </Suspense>
      </div>
    </>
  );
}