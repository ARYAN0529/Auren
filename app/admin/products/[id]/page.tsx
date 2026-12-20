import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProductForm from "@/components/admin/ProductForm";

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  const [{ data: p }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id,name,description,price,discount_price,category_id,images,video_url,is_active,product_variants(size,stock)"
      )
      .eq("id", id)
      .single(),
    supabase.from("categories").select("id,name").order("name"),
  ]);

  if (!p) notFound();

  return (
    <ProductForm
      categories={categories ?? []}
      initial={{
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price),
        discount_price: p.discount_price != null ? Number(p.discount_price) : null,
        category_id: p.category_id,
        images: p.images ?? [],
        video_url: p.video_url,
        is_active: p.is_active,
        variants: p.product_variants.map((v) => ({ size: v.size, stock: v.stock })),
      }}
    />
  );
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Edit product</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <EditProduct params={params} />
      </Suspense>
    </>
  );
}