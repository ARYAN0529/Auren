"use client"; // needs useState for clicks, so it can't be a server component

import { useState } from "react";

export default function ProductGallery(
  { images, name }: { 
    images: string[];      // image path
     name: string }) {      // name of product
  // which image is shown big (starts with the first one)
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-3 sm:gap-4 md:flex-row">
      {/* thumbnails: */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            // shrink-0 stops thumbs from getting squished in the row
            // inactive thumbs are faded, hover brings them back
            className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-20 ${
              i === active
                ? "border-ink"
                : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <img src={src} alt={`${name} ${i + 1}`} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {/* main image: fixed 4:5 ratio so the page height never jumps between images
          overflow-hidden clips the img to the rounded corners */}
      <div className="aspect-[4/5] w-full flex-1 overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
        {images[active] && (
          <img src={images[active]} alt={name} className="h-full w-full object-cover" />
        )}
      </div>
    </div>
  );
}