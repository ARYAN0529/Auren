import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProductForm from "@/components/admin/ProductForm";

async function NewProduct() {
  await connection();

  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("id,name").order("name");

  return <ProductForm categories={categories ?? []} />;
}

export default function NewProductPage() {
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Add product</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <NewProduct />
      </Suspense>
    </>
  );
}