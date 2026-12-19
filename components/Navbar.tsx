import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import CartCount from "@/components/CartCount";

const links = [
  { name: "Shop", href: "/products" },
  { name: "New Arrivals", href: "/products?sort=new" },
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-bg/90 text-ink backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-xl font-semibold tracking-[0.26em] text-ink sm:text-2xl"
        >
          AUREN
        </Link>

        {/* Center links */}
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
        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink sm:gap-5 sm:text-xs sm:tracking-[0.16em]">
          <AuthButton />
          <CartCount />
        </div>
      </nav>

      {/* Mobile quick links */}
      <div className="flex items-center justify-center gap-5 overflow-x-auto border-t border-ink/5 px-4 py-2.5 md:hidden">
        {links.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            className="shrink-0 text-[11px] font-medium uppercase tracking-[0.16em] text-ink/70 transition-colors hover:text-ink"
          >
            {link.name}
          </Link>
        ))}
      </div>
    </header>
  );
}