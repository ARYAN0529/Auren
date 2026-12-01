"use client";

import { useState } from "react";

type Variant = { id: string; size: string; stock: number };

export default function SizePicker({ variants }: { variants: Variant[] }) {
  // Which size the customer clicked (null = none yet)
  const [selected, setSelected] = useState<string | null>(null);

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

      {/* Disabled until a size is picked. We wire it to the cart in the next step */}
      <button
        disabled={!selected}
        className="mt-8 w-full bg-wine py-4 text-sm font-medium uppercase tracking-widest text-white transition hover:bg-wine/90 disabled:bg-gray-300"
      >
        {selected ? "Add to cart" : "Select a size"}
      </button>
    </div>
  );
}