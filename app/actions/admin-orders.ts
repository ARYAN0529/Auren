"use server"; 

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

// "pending" is missing on purpose: only the payment flow can create that state
const schema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "confirmed",
    "processing",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
});

type Result = { ok: true } | { ok: false; error: string };

export async function updateOrderStatus(orderId: string, status: string): Promise<Result> {
  // Server actions are public endpoints, so the admin check must be repeated here
  await requireAdmin();

  const parsed = schema.safeParse({ orderId, status });
  if (!parsed.success) return { ok: false, error: "Invalid status." };

  const supabase = await createClient();

  // Unpaid orders can't be shipped
  const { data: order } = await supabase
    .from("orders")
    .select("payment_status")
    .eq("id", parsed.data.orderId)
    .single();
  if (!order) return { ok: false, error: "Order not found." };
  if (order.payment_status !== "paid")
    return { ok: false, error: "Only paid orders can change status." };

  // RLS is the second lock: this update only works for admins.
  // .select() returns the updated rows, so 0 rows means it was blocked
  const { data: updated, error } = await supabase
    .from("orders")
    .update({ order_status: parsed.data.status })
    .eq("id", parsed.data.orderId)
    .select("id");

  if (error || !updated?.length) return { ok: false, error: "Could not update order." };

  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${parsed.data.orderId}`);
  return { ok: true };
}