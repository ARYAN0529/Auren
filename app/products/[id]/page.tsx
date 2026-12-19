import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server"; // marks a component as per-request
import { createClient } from "@/lib/supabase/server";
import SizePicker from "@/components/SizePicker";
import ProductGallery from "@/components/ProductGallery";
import Link from "next/link";
import { Truck, RotateCcw, ShieldCheck, Lock } from "lucide-react";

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
    // Mobile: 1 column (image on top, info below). md and up: 2 columns.
    // Gap grows with the screen: 6 -> 10 -> 20
    <div className="grid items-start gap-6 md:grid-cols-[1.1fr_1fr] md:gap-10 lg:gap-20">
      {/* Gallery: sticky only on desktop. min-w-0 stops wide images from stretching the grid */}
      <div className="min-w-0 md:sticky md:top-28">
        <ProductGallery images={p.images ?? []} name={p.name} />
      </div>

      {/* Info panel */}
      <div className="flex min-w-0 flex-col">
        {/* Breadcrumb: long product names get cut with "..." instead of overflowing */}
        <nav className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-widest text-ink/35 sm:mb-5">
          <Link href="/products" className="shrink-0 transition-colors hover:text-ink">
            Shop
          </Link>
          <span className="shrink-0">/</span>
          <span className="truncate text-ink/60">{p.name}</span>
        </nav>

        {/* Name: smaller on phones, break-words handles very long names */}
        <h1 className="break-words font-serif text-3xl leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {p.name}
        </h1>

        {/* Price row: flex-wrap lets the badge drop to the next line on small screens */}
        <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mt-5">
          <span className="text-xl font-semibold text-ink sm:text-2xl">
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
        <div className="mt-5 h-px bg-ink/8 sm:mt-6" />

        {/* Description */}
        {p.description && (
          <p className="mt-5 text-sm leading-relaxed text-ink/55 sm:mt-6">{p.description}</p>
        )}

        {/* Size picker + add to cart */}
        <div className="mt-6 sm:mt-8">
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
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-3">
          {[
            { icon: Truck, title: "Free Shipping", subtitle: "On all orders" },
            { icon: RotateCcw, title: "7-Day Returns", subtitle: "Easy exchanges" },
            { icon: ShieldCheck, title: "Genuine Product", subtitle: "100% authentic" },
            { icon: Lock, title: "Secure Checkout", subtitle: "Encrypted payment" },
          ].map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-white/70 px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5"
            >
              <Icon
                className="mt-0.5 h-4 w-4 shrink-0 text-ink/70"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink">{title}</p>
                <p className="mt-0.5 text-[11px] text-ink/50">{subtitle}</p>
              </div>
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
      {/* Less padding on phones (px-4 py-6), original spacing from sm up */}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12">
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