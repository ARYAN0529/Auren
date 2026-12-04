"use client";

import { useState } from "react";
import { useCart } from "@/lib/cartStore";

type Variant = {
  id: string; // variant id (one row in product_variants)
  size: string; // M, S, XL
  stock: number;
};

// the product info the cart needs (sent from the server page)
type Product = {
  id: string;
  name: string;
  price: number; // final price, discount already applied
  image: string;
};

export default function SizePicker({
  variants,
  product,
}: {
  variants: Variant[];
  product: Product;
}) {
  // Which size the customer clicked (null = none yet)
  const [selected, setSelected] = useState<string | null>(null);

  // grab only addItem from the store, so this component doesn't re-render on every cart change
  const addItem = useCart((s) => s.addItem);

  function handleAdd() {
    // find the full variant from the clicked id, we need its size label
    const variant = variants.find((v) => v.id === selected);
    if (!variant) return;

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: variant.size,
    });
  }

  return (
    <div className="mt-8">
      <p className="text-sm font-medium">Select size</p>

      <div className="mt-3 flex gap-3">
        {variants.map((v) => (
          <button
            key={v.id}
            disabled={v.stock === 0} // out of stock = can't click
            onClick={() => setSelected(v.id)}
            className={`h-12 w-12 border text-sm transition ${
              selected === v.id
                ? "border-black bg-black text-white"
                : "border-gray-400 hover:border-black"
            } disabled:cursor-not-allowed disabled:text-gray-300 disabled:line-through`}
          >
            {v.size}
          </button>
        ))}
      </div>

      {/* Disabled until a size is picked */}
      <button
        disabled={!selected}
        onClick={handleAdd}
        className="mt-8 w-full bg-wine py-4 text-sm font-medium uppercase tracking-widest text-white transition hover:bg-wine/90 disabled:bg-gray-300"
      >
        {selected ? "Add to cart" : "Select a size"}
      </button>
    </div>
  );
}