
import Link from "next/link";
import AuthButton from "@/components/AuthButton";

const links = [
  { name: "New Arrivals", href: "/products?sort=new" },
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
  { name: "Kids", href: "/products?category=kids" },
  { name: "Sale", href: "/products?sale=true", red: true },
];

export default function Navbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-white text-black">
      <nav className="mx-auto flex h-20 max-w-7xl items-center px-6">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-bold tracking-[0.25em] text-black"
        >
          AUREN
        </Link>

        {/* Center links */}
        <div className="mx-auto hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`group relative text-xs font-medium uppercase tracking-wider transition-colors ${
                link.red
                  ? "text-red-600 hover:text-red-700"
                  : "text-black/85 hover:text-black"
              }`}
            >
              {link.name}

              {/* Underline */}
              <span className="absolute -bottom-2 left-0 h-px w-0 bg-black transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-6 text-xs font-medium uppercase tracking-widest text-black md:ml-0">
          <AuthButton />
          <Link
            href="/cart"
            className="text-black transition-colors hover:text-black/50"
          >
            Cart (0)
          </Link>
        </div>
      </nav>
    </header>
  );
}