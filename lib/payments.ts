import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Not in a "use server" file on purpose: every export there becomes a public endpoint
export async function markOrderPaid(orderId: string, paymentId: string) {
  const admin = createAdminClient();

  // Only flips pending -> paid. Running it twice changes nothing (idempotent)
  const { error } = await admin
    .from("orders")
    .update({
      payment_status: "paid",
      order_status: "confirmed",
      razorpay_payment_id: paymentId,
    })
    .eq("id", orderId)
    .eq("payment_status", "pending");

  return !error;
}