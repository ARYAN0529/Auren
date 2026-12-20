"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct } from "@/app/actions/admin-products";

export default function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function onClick() {
    if (!confirm("Delete this product permanently?")) return;
    startTransition(async () => {
      const res = await deleteProduct(id);
      if (!res.ok) return alert(res.error);
      router.refresh(); // reload the list
    });
  }

  return (
    <button onClick={onClick} disabled={isPending} className="text-red-600 underline disabled:opacity-50">
      {isPending ? "Deleting..." : "Delete"}
    </button>
  );
}