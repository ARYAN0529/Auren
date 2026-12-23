import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server"; // marks a component as per-request
import { createClient } from "@/lib/supabase/server";
import ProductCard from "@/components/ProductCard";

// sort added: the navbar's "New Arrivals" link sends ?sort=new
type Params = Promise<{ category?: string; sale?: string; sort?: string }>;

const FILTERS = [
  { label: "All", href: "/products", match: (p: { category?: string; sort?: string; sale?: string }) => !p.category && !p.sort && !p.sale },
  { label: "New Arrivals", href: "/products?sort=new", match: (p: { sort?: string }) => p.sort === "new" },
  { label: "Women", href: "/products?category=women", match: (p: { category?: string }) => p.category === "women" },
  { label: "Men", href: "/products?category=men", match: (p: { category?: string }) => p.category === "men" },
];

// Fetches data, so it sits inside <Suspense> below
async function ProductGrid({ searchParams }: { searchParams: Params }) {
  await connection(); // FIRST line: fixes the blocking-prerender-current-time error

  const resolved = await searchParams;
  const { category, sale, sort } = resolved;
  const supabase = await createClient();

  // !inner lets us filter by the category slug
  let query = supabase
    .from("products")
    .select("id,name,price,discount_price,images,categories!inner(slug)")
    .order("created_at", { ascending: false }); // newest first

  if (category) query = query.eq("categories.slug", category);
  if (sale) query = query.not("discount_price", "is", null);

  // New Arrivals = only the latest 12, no date math needed
  if (sort === "new") query = query.limit(12);

  const { data: products, error } = await query;

  if (error) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-8 text-center text-sm text-ink/60">
        Unable to load products: {error.message}
      </div>
    );
  }

  return (
    <>
      {/* Filter bar + count */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => {
            const active = f.match(resolved);
            return (
              <Link
                key={f.label}
                href={f.href}
                className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
                  active
                    ? "bg-accent text-white shadow-sm"
                    : "border border-ink/15 bg-white text-muted hover:border-ink/40 hover:text-ink"
                }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>

        <p className="text-xs uppercase tracking-widest text-ink/45">
          {products?.length ?? 0} {products?.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      {!products?.length ? (
        <div className="rounded-2xl border border-ink/10 bg-white/70 px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink">No pieces found</p>
          <p className="mt-2 text-sm text-ink/55">Try browsing our full collection.</p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-accent/90"
          >
            View All
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} {...p} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] rounded-2xl bg-ink/10" />
                <div className="mt-3 h-4 w-3/4 rounded bg-ink/10" />
                <div className="mt-2 h-3 w-1/3 rounded bg-ink/10" />
              </div>
            ))}
          </div>
        }
      >
        <ProductGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}