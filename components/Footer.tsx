import Link from "next/link";

export default function Footer() { return ( <footer className="border-t border-black/5 bg-white"> <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-7 md:flex-row md:px-10">

    {/* Logo */}
    <Link
      href="/"
      className="text-lg font-semibold tracking-[0.22em] text-black"
    >
      AUREN
    </Link>

    {/* Copyright */}
    <p className="text-[10px] font-medium tracking-wider text-gray-400">
      © 2026 AUREN. ALL RIGHTS RESERVED.
    </p>

    {/* Tagline */}
    <p className="text-[10px] uppercase tracking-[0.18em] text-gray-400">
      Designed for everyday living.
    </p>

  </div>
</footer>


); }