"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Item = {
  id: string;
  name: string;
  type: string;
  price: number;
  discount_price?: number | null;
  img: string;
};

// Exact names, prices and images from Supabase — women = FILE1–4, men = FILE5–7
const data: Record<string, Item[]> = {
  Women: [
    { id: "6e4cbaaa", name: "Round Neck Graphic Sweatshirt",         type: "Women's", price: 1199, img: "/products/FILE1.webp" },
    { id: "4a7a4bf8", name: "Black Graphic Hoodie",                  type: "Women's", price: 1199, img: "/products/FILE2.webp" },
    { id: "373d15dc", name: "Off-White Graphic Sweatshirt",          type: "Women's", price: 1200, img: "/products/FILE3.webp" },
    { id: "e8aa3db8", name: "Graphic Hoodie",                        type: "Women's", price: 1999, img: "/products/FILE4.webp" },
  ],
  Men: [
    { id: "1522f73f", name: "StyleCast Sweatshirt",                  type: "Men's",   price: 1698, img: "/products/FILE5.webp" },
    { id: "204c0789", name: "Grey Winter Baggy Sweatshirt",          type: "Men's",   price: 1230, img: "/products/FILE6.webp" },
    { id: "59685fa6", name: "Round Neck Graphic Sweatshirt",         type: "Men's",   price: 1199, img: "/products/FILE7.webp" },
  ],
};

const tabs = Object.keys(data);

export default function HolidayGifts() {
  const [active, setActive] = useState("Women");

  return (
    <section className="bg-bg py-10 px-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-ink/40">Curated for you</p>
            <h2 className="mt-1 font-serif text-4xl text-ink">Holiday Gifts</h2>
          </div>
          <Link
            href="/products"
            className="text-xs font-medium uppercase tracking-widest text-ink/50 underline-offset-4 hover:underline"
          >
            Shop all →
          </Link>
        </div>

        {/* Tab switcher */}
        <div className="mt-5 inline-flex gap-1 rounded-full border border-ink/10 bg-white p-1">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActive(t)}
              className={`rounded-full px-6 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                active === t
                  ? "bg-ink text-white shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-auto md:grid md:max-w-6xl md:grid-cols-4 md:overflow-visible md:px-0">
        {data[active].map((p) => (
          <Link
            key={p.id}
            href={`/products?category=${active.toLowerCase()}`}
            className="group w-60 shrink-0 snap-start overflow-hidden rounded-2xl border border-ink/10 bg-white/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:bg-white hover:shadow-md md:w-auto"
          >
            {/* Image */}
            <div className="relative aspect-[3/4] overflow-hidden bg-bg">
              <Image
                src={p.img}
                alt={p.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="256px"
              />
              {p.discount_price && (
                <span className="absolute top-3 left-3 rounded-full bg-secondary px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">
                  Sale
                </span>
              )}
            </div>

            {/* Info */}
            <div className="px-4 py-4">
              <p className="truncate text-sm font-medium text-ink leading-snug">{p.name}</p>
              <p className="mt-0.5 text-xs text-ink/45">{p.type}</p>
              <div className="mt-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    ₹{(p.discount_price ?? p.price).toLocaleString("en-IN")}
                  </span>
                  {p.discount_price && (
                    <span className="text-xs text-ink/35 line-through">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium text-ink/45 transition-colors group-hover:text-ink">
                  Explore →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
