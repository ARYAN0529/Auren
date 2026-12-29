import Link from "next/link";

export default function Footer() {
  return (
    <footer className="rounded-t-[2rem] bg-ink text-white sm:rounded-t-[3rem]">
      <div className="mx-auto max-w-7xl px-6 pt-10 pb-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 transition-opacity hover:opacity-85"
            >
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white p-0.5">
                <img
                  src="/logo.png"
                  alt="AUREN crest"
                  className="h-full w-full scale-125 object-contain"
                />
              </span>
              <span className="font-serif text-xl font-semibold tracking-[0.26em] text-white">
                AUREN
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/60">
              Modern essentials designed for everyday living. Heavyweight fabrics, clean silhouettes, and honest pricing.
            </p>
          </div>

          {/* Shop links */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/45">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-white/75">
              <li>
                <Link href="/products" className="transition-colors hover:text-white">
                  All Essentials
                </Link>
              </li>
              <li>
                <Link href="/products?sort=new" className="transition-colors hover:text-white">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/products?category=women" className="transition-colors hover:text-white">
                  Women
                </Link>
              </li>
              <li>
                <Link href="/products?category=men" className="transition-colors hover:text-white">
                  Men
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/45">
              Customer Care
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-white/75">
              <li>
                <Link href="/cart" className="transition-colors hover:text-white">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <span className="text-white/60">Free Pan-India Shipping</span>
              </li>
              <li>
                <span className="text-white/60">7-Day Easy Returns</span>
              </li>
              <li>
                <span className="text-white/60">Encrypted Checkout</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-white/45 sm:flex-row">
          <p>© 2026 AUREN. All rights reserved.</p>
          <p className="uppercase tracking-[0.2em]">Designed for everyday living</p>
        </div>
      </div>
    </footer>
  );
}