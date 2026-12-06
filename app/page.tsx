import Link from "next/link";
import Image from "next/image";
import HolidayGifts from "@/components/HolidayGifts";

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative min-h-screen bg-bg px-6 pt-28 pb-16 overflow-hidden">

        {/* Colour blobs — purely decorative */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-lilac/30 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -right-24 h-[360px] w-[360px] rounded-full bg-teal/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-[300px] w-[300px] rounded-full bg-mint/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl">

          {/* Top row: eyebrow + badge */}
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.35em] text-ink/40">
              New Season — 2025
            </p>
            <span className="rounded-full bg-lilac px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink">
              Up to 40% off
            </span>
          </div>

          {/* Main layout: headline left, images right */}
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 md:items-end">

            {/* Left — text */}
            <div>
              <h1 className="font-serif text-6xl leading-[1.05] tracking-tight text-ink md:text-7xl lg:text-8xl">
                Wear<br />What<br />
                <span className="italic">Matters.</span>
              </h1>

              <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink/50">
                Timeless essentials designed for everyday living. New season pieces at our best prices.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-3 rounded-full bg-ink px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-all duration-300 hover:bg-black"
                >
                  Shop now →
                </Link>
                <Link
                  href="/products?sort=new"
                  className="inline-flex items-center gap-3 rounded-full border border-ink/20 px-8 py-3.5 text-sm font-medium tracking-wide text-ink transition-all duration-300 hover:border-ink"
                >
                  New arrivals
                </Link>
              </div>

              {/* Mini stats */}
              <div className="mt-14 flex gap-10">
                {[
                  { stat: "10k+", label: "Products" },
                  { stat: "40%", label: "Max off" },
                  { stat: "Free", label: "Returns" },
                ].map(({ stat, label }) => (
                  <div key={label}>
                    <p className="text-2xl font-semibold text-ink">{stat}</p>
                    <p className="text-[10px] uppercase tracking-widest text-ink/35">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — product image collage */}
            <div className="relative flex justify-center md:justify-end">
              {/* Large card — women */}
              <div className="relative h-[420px] w-[280px] overflow-hidden rounded-2xl bg-white shadow-sm md:h-[500px] md:w-[320px]">
                <Image
                  src="/products/FILE2.webp"
                  alt="Women's collection"
                  fill
                  className="object-cover"
                  sizes="320px"
                  priority
                />
              </div>

              {/* Floating small card — men top left */}
              <div className="absolute -left-4 top-10 h-[160px] w-[130px] overflow-hidden rounded-xl bg-white shadow-md md:-left-16">
                <Image
                  src="/products/FILE6.webp"
                  alt="Men's collection"
                  fill
                  className="object-cover"
                  sizes="130px"
                />
              </div>

              {/* Floating small card — men bottom left */}
              <div className="absolute -left-4 bottom-10 h-[140px] w-[120px] overflow-hidden rounded-xl bg-white shadow-md md:-left-12">
                <Image
                  src="/products/FILE7.webp"
                  alt="Men's collection"
                  fill
                  className="object-cover"
                  sizes="120px"
                />
              </div>

              {/* Accent pill */}
              <div className="absolute -bottom-4 right-4 rounded-full bg-teal px-5 py-2 text-xs font-semibold text-ink shadow-sm">
                Black Friday Sale
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="overflow-hidden border-y border-ink/8 bg-white py-4">
        <div className="flex animate-marquee gap-12 whitespace-nowrap text-[11px] uppercase tracking-[0.3em] text-ink/40">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="shrink-0">
              New Arrivals &nbsp;·&nbsp; Free Returns &nbsp;·&nbsp; Black Friday Sale &nbsp;·&nbsp; Up to 40% off &nbsp;·&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── Holiday Gifts ── */}
      <HolidayGifts />
    </>
  );
}
