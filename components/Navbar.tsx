import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import CartCount from "@/components/CartCount";

const links = [
  { name: "New Arrivals", href: "/products?sort=new" },
  { name: "Men", href: "/products?category=men" },
  { name: "Women", href: "/products?category=women" },
];

export default function Navbar() {
  return (
    <header className="absolute inset-x-0 top-0 z-50 bg-bg/80 backdrop-blur-sm text-ink border-b border-ink/5">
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
              className="group relative text-xs font-medium uppercase tracking-wider text-black/85 transition-colors hover:text-black"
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
          <CartCount />
        </div>
      </nav>
    </header>
  );
}