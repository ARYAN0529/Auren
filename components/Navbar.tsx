"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import AuthButton from "@/components/AuthButton";
import CartCount from "@/components/CartCount";

const links = [
  { name: "Shop", href: "/products" },
  { name: "New Arrivals", href: "/products?sort=new" },
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 rounded-b-[1.75rem] border-b border-[#EAE5D8] bg-[#FDFDFC]/95 text-[#1B1A18] shadow-sm backdrop-blur-md sm:rounded-b-[2.5rem]">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-8">
        {/* Left: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-bg md:hidden"
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 transition-opacity hover:opacity-85"
          >
            <img
              src="/logo.png"
              alt="AUREN crest"
              className="h-11 w-11 shrink-0 scale-125 object-contain sm:h-12 sm:w-12"
            />
            <span className="font-serif text-xl font-semibold tracking-[0.26em] text-ink sm:text-2xl">
              AUREN
            </span>
          </Link>
        </div>

        {/* Center links (desktop) */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="group relative text-xs font-medium uppercase tracking-[0.18em] text-ink/75 transition-colors hover:text-ink"
            >
              {link.name}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-ink sm:gap-3 sm:text-xs">
          <AuthButton />
          <CartCount />
        </div>
      </nav>

      {/* Mobile dropdown menu */}
      {open && (
        <div className="border-t border-[#EAE5D8] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-1 text-xs font-medium uppercase tracking-[0.18em] text-ink/80 transition-colors hover:text-ink"
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}