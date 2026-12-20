"use server"; // runs only on the server

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

// Local files (/products/x.webp) and https URLs (Cloudinary later) are both fine
const imageUrl = z
  .string()
  .trim()
  .refine((s) => s.startsWith("/") || s.startsWith("https://"), "Images must be https:// URLs or /paths");

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter a product name").max(200),
    description: z.string().trim().max(2000),
    price: z.number().positive("Price must be above 0").max(1000000),
    discountPrice: z.number().positive("Discount must be above 0").nullable(),
    categoryId: z.string().uuid("Choose a category"),
    images: z.array(imageUrl).max(8),
    videoUrl: z
      .string()
      .trim()
      .refine((s) => s === "" || s.startsWith("https://"), "Video must be an https:// URL"),
    isActive: z.boolean(),
    variants: z
      .array(
        z.object({
          size: z.string().trim().toUpperCase().min(1, "Enter a size").max(10),
          stock: z.number().int("Stock must be a whole number").min(0).max(100000),
        })
      )
      .min(1, "Add at least one size"),
  })
  .refine((d) => d.discountPrice === null || d.discountPrice < d.price, {
    message: "Discount price must be lower than the price",
    path: ["discountPrice"],
  })
  .refine((d) => new Set(d.variants.map((v) => v.size)).size === d.variants.length, {
    message: "Each size can appear only once",
    path: ["variants"],
  });

type Result = { ok: true; id: string } | { ok: false; error: string };

export async function createProduct(input: unknown): Promise<Result> {
  // Server actions are public endpoints, so the admin check is repeated here
  await requireAdmin();

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;

  const supabase = await createClient();

  // RLS is the second lock: only admins are allowed to insert into products
  const { data: product, error } = await supabase
    .from("products")
    .insert({
      name: d.name,
      description: d.description || null,
      price: d.price,
      discount_price: d.discountPrice,
      category_id: d.categoryId,
      images: d.images,
      video_url: d.videoUrl || null,
      is_active: d.isActive,
    })
    .select("id")
    .single();
  if (error || !product) return { ok: false, error: "Could not create product." };

  const { error: vErr } = await supabase
    .from("product_variants")
    .insert(d.variants.map((v) => ({ product_id: product.id, size: v.size, stock: v.stock })));

  // No half-created products: if sizes fail, remove the product again
  if (vErr) {
    await supabase.from("products").delete().eq("id", product.id);
    return { ok: false, error: "Could not save sizes." };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true, id: product.id };
}

export async function updateProduct(id: string, input: unknown): Promise<Result> {
  await requireAdmin();

  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid product." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;

  const supabase = await createClient();

  const { data: updated, error } = await supabase
    .from("products")
    .update({
      name: d.name,
      description: d.description || null,
      price: d.price,
      discount_price: d.discountPrice,
      category_id: d.categoryId,
      images: d.images,
      video_url: d.videoUrl || null,
      is_active: d.isActive,
    })
    .eq("id", id)
    .select("id");
  if (error || !updated?.length) return { ok: false, error: "Could not update product." };

  // Sizes: update existing ones and add new ones in one call (unique on product_id + size)
  const { error: upErr } = await supabase
    .from("product_variants")
    .upsert(
      d.variants.map((v) => ({ product_id: id, size: v.size, stock: v.stock })),
      { onConflict: "product_id,size" }
    );
  if (upErr) return { ok: false, error: "Could not save sizes." };

  // Sizes removed in the form get deleted
  const { data: existing } = await supabase
    .from("product_variants")
    .select("id,size")
    .eq("product_id", id);
  const keep = new Set(d.variants.map((v) => v.size));
  const removeIds = (existing ?? []).filter((e) => !keep.has(e.size)).map((e) => e.id);
  if (removeIds.length) await supabase.from("product_variants").delete().in("id", removeIds);

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  return { ok: true, id };
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();

  if (!z.string().uuid().safeParse(id).success) return { ok: false, error: "Invalid product." };

  const supabase = await createClient();
  // Old orders keep their own name/price snapshot, so deleting is safe for history
  const { data: deleted, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id");
  if (error || !deleted?.length) return { ok: false, error: "Could not delete product." };

  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true, id };
}