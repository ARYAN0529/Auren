import Link from "next/link";
import Image from "next/image";
import { Dancing_Script } from "next/font/google";
import { ArrowRight, Sparkles, ShieldCheck, Truck } from "lucide-react";
import HolidayGifts from "@/components/HolidayGifts";

const cursive = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"] });

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-bg px-4 pt-4 pb-3 sm:px-8 md:py-5">
        <div className="relative z-10 mx-auto max-w-7xl">
          {/* Main layout: headline left, images right */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center md:gap-8">
            {/* Left — editorial copy */}
            <div className="flex flex-col items-start">
              <h1 className="font-serif text-5xl font-medium leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-[4.75rem]">
                Everyday
                <br />
                <span className={`${cursive.className} text-[#9E2A2B]`}>
                  essentials.
                </span>
              </h1>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted sm:mt-3 sm:text-base">
                Timeless essentials designed for everyday living. New season pieces at our best prices.
              </p>

              <div className="mt-2.5 flex w-full flex-col gap-2.5 sm:mt-5 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
                <Link
                  href="/products"
                  className="relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-ink px-7 py-3 text-sm font-medium tracking-wide text-white shadow-sm transition-colors duration-200 hover:bg-black sm:w-auto"
                >
                  <span
                    aria-hidden="true"
                    className="animate-btn-wave pointer-events-none absolute inset-y-0 left-0 w-2/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <span className="relative">Shop Collection</span>
                  <ArrowRight
                    className="relative h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/products?sort=new"
                  className="inline-flex w-full items-center justify-center rounded-full border border-ink/15 bg-white px-7 py-3 text-sm font-medium tracking-wide text-ink transition-all duration-200 hover:border-ink/40 sm:w-auto"
                >
                  New Arrivals
                </Link>
              </div>

              {/* Mini stats (desktop only) */}
              <div className="mt-7 hidden w-full max-w-md items-center justify-between gap-6 border-t border-[#EAE5D8] pt-5 md:flex md:justify-start md:gap-10">
                {[
                  { stat: "10k+", label: "Products" },
                  { stat: "40%", label: "Max off" },
                  { stat: "Free", label: "Returns" },
                ].map(({ stat, label }) => (
                  <div key={label}>
                    <p className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                      {stat}
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — editorial bento image grid (first on mobile) */}
            <div className="order-first grid grid-cols-2 grid-rows-2 gap-3 md:order-last">
              {/* Tall featured card — Women's */}
              <Link
                href="/products?category=women"
                className="group relative row-span-2 h-[320px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm sm:h-[440px]"
              >
                <Image
                  src="/products/FILE2.webp"
                  alt="Women's collection"
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 280px"
                  priority
                />
                <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl bg-white/90 px-3 py-2 backdrop-blur-sm sm:inset-x-3 sm:bottom-3 sm:px-3.5 sm:py-2.5">
                  <span className="text-[11px] font-medium tracking-wide text-ink sm:text-xs">
                    Women&apos;s Edit
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink/60 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>

              {/* Top right card — Men's */}
              <Link
                href="/products?category=men"
                className="group relative h-[154px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm sm:h-[214px]"
              >
                <Image
                  src="/products/FILE6.webp"
                  alt="Men's collection"
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 260px"
                />
                <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl bg-white/90 px-3 py-1.5 backdrop-blur-sm">
                  <span className="text-[11px] font-medium tracking-wide text-ink">
                    Men&apos;s Edit
                  </span>
                  <ArrowRight className="h-3 w-3 text-ink/60 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>

              {/* Bottom right card — New Arrivals */}
              <Link
                href="/products?sort=new"
                className="group relative h-[154px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm sm:h-[214px]"
              >
                <Image
                  src="/products/FILE7.webp"
                  alt="New arrivals"
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, 260px"
                />
                <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl bg-white/90 px-3 py-1.5 backdrop-blur-sm">
                  <span className="text-[11px] font-medium tracking-wide text-ink">
                    New Arrivals
                  </span>
                  <ArrowRight className="h-3 w-3 text-ink/60 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="mt-2 overflow-hidden border-y border-ink/10 bg-white/70 py-3">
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
      <section className="rounded-t-[2rem] border-t border-ink/10 bg-white/60 px-4 py-8 shadow-[0_-4px_16px_-4px_rgba(27,26,24,0.07)] sm:rounded-t-[3rem] sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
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
