"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cartStore";

type Variant = { id: string; size: string; stock: number };
type Product  = { id: string; name: string; price: number; image: string };

export default function SizePicker({
  variants,
  product,
}: {
  variants: Variant[];
  product: Product;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [added, setAdded]       = useState(false);
  const addItem = useCart((s) => s.addItem);

  function handleAdd() {
    const variant = variants.find((v) => v.id === selected);
    if (!variant) return;

    addItem({
      productId: product.id,
      name:      product.name,
      price:     product.price,
      image:     product.image,
      size:      variant.size,
    });

    setAdded(true);
  }

  return (
    <div>
      {/* Size label */}
      <p className="text-xs font-medium uppercase tracking-widest text-ink/50">
        Select size
      </p>

      {/* Size buttons */}
      <div className="mt-3 flex flex-wrap gap-2">
        {variants.map((v) => {
          const isSelected = selected === v.id;
          const oos        = v.stock === 0;
          return (
            <button
              key={v.id}
              disabled={oos}
              onClick={() => { setSelected(v.id); setAdded(false); }}
              className={`h-11 min-w-[2.75rem] rounded-lg border px-3 text-sm font-medium transition-all duration-200
                ${isSelected
                  ? "border-ink bg-ink text-white shadow-sm"
                  : "border-ink/15 bg-white text-ink hover:border-ink/50"
                }
                ${oos ? "cursor-not-allowed opacity-30 line-through" : ""}
              `}
            >
              {v.size}
            </button>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="mt-6 flex flex-col gap-3">
        {/* Add to cart */}
        <button
          disabled={!selected}
          onClick={handleAdd}
          className={`w-full rounded-xl py-4 text-sm font-medium uppercase tracking-widest transition-all duration-300
            ${selected
              ? "bg-accent text-white hover:bg-accent/90 active:scale-[0.98]"
              : "cursor-not-allowed bg-ink/10 text-muted"
            }
          `}
        >
          {added ? "✓ Added to cart" : selected ? "Add to cart" : "Select a size"}
        </button>

        {/* View cart — only shown after adding */}
        {added && (
          <Link
            href="/cart"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink/20 py-4 text-sm font-medium tracking-wide text-ink transition-all duration-200 hover:border-ink hover:bg-ink hover:text-white"
          >
            View cart →
          </Link>
        )}
      </div>
    </div>
  );
}
