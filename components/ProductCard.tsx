import Link from "next/link";
import { cldUrl } from "@/lib/cloudinary";

type Props = {
  id: string;
  name: string;
  price: number;
  discount_price: number | null;
  images: string[];
};

export default function ProductCard({ id, name, price, discount_price, images }: Props) {
  const img = images[0];
  const finalPrice = discount_price ?? price;
  const discountPct = discount_price
    ? Math.round(((price - discount_price) / price) * 100)
    : null;

  return (
    <Link href={`/products/${id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {img && (
          <img
            src={cldUrl(img, 600)}
            // The browser picks the smallest version that fits the screen
            srcSet={`${cldUrl(img, 400)} 400w, ${cldUrl(img, 800)} 800w`}
            sizes="(min-width: 768px) 25vw, 50vw"
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        {discountPct && (
          <span className="absolute top-3 left-3 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink">
            {discountPct}% off
          </span>
        )}
      </div>
      <div className="mt-3 px-0.5">
        <p className="line-clamp-2 text-sm font-medium leading-snug text-ink transition-colors group-hover:text-ink/75">
          {name}
        </p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-sm font-semibold text-ink">
            ₹{finalPrice.toLocaleString("en-IN")}
          </span>
          {discount_price && (
            <span className="text-xs text-muted line-through">
              ₹{price.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}