import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, ShieldCheck, Truck } from "lucide-react";
import HolidayGifts from "@/components/HolidayGifts";

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-bg px-6 py-8 md:py-10">
        {/* Subtle ambient glow */}
        <div className="pointer-events-none absolute -top-32 -left-32 h-[380px] w-[380px] rounded-full bg-lilac/25 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 -right-24 h-[300px] w-[300px] rounded-full bg-teal/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-[240px] w-[240px] rounded-full bg-mint/15 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* Main layout: headline left, images right */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
            {/* Left — editorial copy */}
            <div>
              <h1 className="font-serif text-5xl leading-[1.04] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                Wear<br />What<br />
                <span className="italic">Matters.</span>
              </h1>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60 sm:text-base">
                Timeless essentials designed for everyday living. New season pieces at our best prices.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/products"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-ink px-7 py-3 text-sm font-medium tracking-wide text-white transition-all duration-200 hover:bg-ink/85 sm:w-auto"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <Link
                  href="/products?sort=new"
                  className="inline-flex w-full items-center justify-center rounded-full border border-ink/20 bg-white/50 px-7 py-3 text-sm font-medium tracking-wide text-ink transition-all duration-200 hover:border-ink hover:bg-white sm:w-auto"
                >
                  New Arrivals
                </Link>
              </div>

              {/* Mini stats */}
              <div className="mt-8 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-6">
                {[
                  { stat: "10k+", label: "Products" },
                  { stat: "40%", label: "Max off" },
                  { stat: "Free", label: "Returns" },
                ].map(({ stat, label }) => (
                  <div key={label}>
                    <p className="text-xl font-semibold tracking-tight text-ink">{stat}</p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-widest text-ink/45">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — product image collage */}
            <div className="relative mx-auto flex w-full max-w-[320px] justify-center md:mx-0 md:max-w-none md:justify-end">
              {/* Large card — women */}
              <Link
                href="/products?category=women"
                className="group relative h-[340px] w-[240px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm sm:h-[380px] sm:w-[270px] md:h-[420px] md:w-[300px]"
              >
                <Image
                  src="/products/FILE2.webp"
                  alt="Women's collection"
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 270px, 300px"
                  priority
                />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl bg-bg/90 px-3.5 py-2.5 backdrop-blur-sm">
                  <span className="text-xs font-medium tracking-wide text-ink">Women&apos;s Edit</span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink/60 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>

              {/* Floating small card — men top left */}
              <Link
                href="/products?category=men"
                className="group absolute left-0 top-6 hidden h-[135px] w-[105px] overflow-hidden rounded-xl border border-ink/10 bg-white shadow-md sm:block md:-left-8 md:top-8 lg:-left-12 lg:h-[150px] lg:w-[120px]"
              >
                <Image
                  src="/products/FILE6.webp"
                  alt="Men's collection"
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="120px"
                />
              </Link>

              {/* Floating small card — men bottom left */}
              <Link
                href="/products?category=men"
                className="group absolute bottom-8 left-0 hidden h-[125px] w-[100px] overflow-hidden rounded-xl border border-ink/10 bg-white shadow-md sm:block md:-left-6 lg:-left-8 lg:h-[140px] lg:w-[115px]"
              >
                <Image
                  src="/products/FILE7.webp"
                  alt="Men's sweatshirt"
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="115px"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="overflow-hidden border-y border-ink/10 bg-white/70 py-3.5">
        <div className="flex animate-marquee gap-12 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.28em] text-ink/50">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="shrink-0">
              New Season 2026 &nbsp;·&nbsp; Free Shipping &nbsp;·&nbsp; 7-Day Returns &nbsp;·&nbsp; Small-Batch Essentials &nbsp;·&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── Holiday Gifts ── */}
      <HolidayGifts />

      {/* ── Brand Values Strip ── */}
      <section className="border-t border-ink/10 bg-white/60 px-6 py-10">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: "Thoughtful Fabrics",
              desc: "Crafted in breathable, heavyweight cotton blends made to hold their shape wash after wash.",
            },
            {
              icon: Truck,
              title: "Complimentary Delivery",
              desc: "Free pan-India shipping on every order with dispatched tracking straight to your inbox.",
            },
            {
              icon: ShieldCheck,
              title: "7-Day Hassle-Free Returns",
              desc: "Need a different fit? Exchange or return unworn pieces within 7 days of delivery.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-bg text-ink">
                <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink/55">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
