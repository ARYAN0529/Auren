import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Not in a "use server" file on purpose: everything exported there becomes a public endpoint
export async function markOrderPaid(orderId: string, paymentId: string) {
  const admin = createAdminClient();

  // One database call: marks paid + reduces stock together
  const { error } = await admin.rpc("confirm_payment", {
    p_order_id: orderId,
    p_payment_id: paymentId,
  });

  // No error = success, even if it was already paid (safe to call twice)
  return !error;
}