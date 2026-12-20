"use client"; // form with lots of state

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/app/actions/admin-products";

type Category = { id: string; name: string };

export type ProductInitial = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  category_id: string | null;
  images: string[];
  video_url: string | null;
  is_active: boolean;
  variants: { size: string; stock: number }[];
};

const input =
  "w-full border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-black";
const label = "mb-1 block text-sm font-medium";

// Starting sizes for a new product (change the stock numbers as needed)
const DEFAULT_SIZES = ["S", "M", "L", "XL"].map((size) => ({ size, stock: 10 }));

export default function ProductForm({
  categories,
  initial,
}: {
  categories: Category[];
  initial?: ProductInitial; // present = edit mode, missing = add mode
}) {
  const router = useRouter();

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [discount, setDiscount] = useState(
    initial?.discount_price != null ? String(initial.discount_price) : ""
  );
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  // One URL per line. Cloudinary upload will fill this later
  const [images, setImages] = useState((initial?.images ?? []).join("\n"));
  const [videoUrl, setVideoUrl] = useState(initial?.video_url ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [variants, setVariants] = useState(initial?.variants ?? DEFAULT_SIZES);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateVariant(i: number, patch: Partial<{ size: string; stock: number }>) {
    setVariants((list) => list.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    // The server validates everything again, so this is only packaging
    const payload = {
      name,
      description,
      price: Number(price),
      discountPrice: discount === "" ? null : Number(discount),
      categoryId,
      images: images.split("\n").map((s) => s.trim()).filter(Boolean),
      videoUrl,
      isActive,
      variants,
    };

    const res = initial
      ? await updateProduct(initial.id, payload)
      : await createProduct(payload);

    setSaving(false);
    if (!res.ok) return setError(res.error);

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div>
        <label className={label}>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={input} required />
      </div>

      <div>
        <label className={label}>Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          rows={4} className={input} />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={label}>Price (₹)</label>
          <input type="number" min="0" step="0.01" value={price}
            onChange={(e) => setPrice(e.target.value)} className={input} required />
        </div>
        <div>
          <label className={label}>Discount price (₹)</label>
          <input type="number" min="0" step="0.01" value={discount}
            onChange={(e) => setDiscount(e.target.value)} placeholder="Optional" className={input} />
        </div>
        <div>
          <label className={label}>Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
            className={input} required>
            <option value="">Select...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sizes and stock: one row per size */}
      <div>
        <label className={label}>Sizes and stock</label>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="flex gap-2">
              <input value={v.size} onChange={(e) => updateVariant(i, { size: e.target.value })}
                placeholder="Size" className={`${input} w-24`} />
              <input type="number" min="0" value={v.stock}
                onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })}
                placeholder="Stock" className={`${input} w-32`} />
              <button type="button"
                onClick={() => setVariants((list) => list.filter((_, idx) => idx !== i))}
                className="px-2 text-sm text-red-600">
                Remove
              </button>
            </div>
          ))}
        </div>
        <button type="button"
          onClick={() => setVariants((list) => [...list, { size: "", stock: 0 }])}
          className="mt-2 text-sm underline">
          + Add size
        </button>
      </div>

      <div>
        <label className={label}>Image URLs (one per line, first one is the main photo)</label>
        <textarea value={images} onChange={(e) => setImages(e.target.value)} rows={4}
          placeholder="/products/file1.webp" className={input} />
      </div>

      <div>
        <label className={label}>Video URL (optional)</label>
        <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://..." className={input} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Active (visible in the shop)
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={saving}
        className="bg-black px-8 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50">
        {saving ? "Saving..." : initial ? "Save changes" : "Create product"}
      </button>
    </form>
  );
}