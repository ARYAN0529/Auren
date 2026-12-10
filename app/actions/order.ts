"use server";

import Razorpay from "razorpay";
import crypto from "crypto";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { markOrderPaid } from "@/lib/payments";

// The browser sends ONLY ids, size and quantity. Never prices.
const inputSchema = z.object({
  addressId: z.string().uuid(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        size: z.string().min(1).max(10),
        qty: z.number().int().min(1).max(10),
      })
    )
    .min(1)
    .max(20),
});

type CreateResult =
  | { ok: true; orderId: string; razorpayOrderId: string; amount: number }
  | { ok: false; error: string };

export async function createOrder(
  addressId: string,
  items: { productId: string; size: string; qty: number }[]
): Promise<CreateResult> {
  // 1. Logged in?
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please log in to continue." };

  // 2. Validate input
  const parsed = inputSchema.safeParse({ addressId, items });
if (!parsed.success) {
  const i = parsed.error.issues[0];
  return { ok: false, error: `Invalid ${i.path.join(".")}: ${i.message}` };
}
  // 3. Address must belong to this user (RLS enforces it too)
  const { data: address } = await supabase
    .from("addresses")
    .select("id,full_name,phone,address_line,city,state,pincode")
    .eq("id", parsed.data.addressId)
    .eq("user_id", user.id)
    .single();
  if (!address) return { ok: false, error: "Select a valid address." };

  // 4. Load real prices + stock from the DB
  const admin = createAdminClient();
  const productIds = [...new Set(parsed.data.items.map((i) => i.productId))];
  const { data: variants } = await admin
    .from("product_variants")
    .select("id,size,stock,product_id,products!inner(name,price,discount_price,is_active)")
    .in("product_id", productIds);

  // 5. Build the lines and total. Money is counted in paise (integers) to avoid float errors
  let totalPaise = 0;
  const lines = [];
  for (const item of parsed.data.items) {
    const v = variants?.find((x) => x.product_id === item.productId && x.size === item.size);
    const p = v && (Array.isArray(v.products) ? v.products[0] : v.products);

    if (!v || !p || !p.is_active)
      return { ok: false, error: "An item in your cart is no longer available." };
    if (v.stock < item.qty)
      return { ok: false, error: `Only ${v.stock} left of ${p.name} (${item.size}).` };

    const sellPaise = Math.round(Number(p.discount_price ?? p.price) * 100);
    totalPaise += sellPaise * item.qty;
    lines.push({
      product_id: item.productId,
      variant_id: v.id,
      product_name: p.name, // snapshot: old orders never change
      size: item.size,
      quantity: item.qty,
      original_price: Number(p.price),
      selling_price: sellPaise / 100,
    });
  }

  // 6. Create the PENDING order (service role: users can't insert orders themselves)
  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({
      user_id: user.id,
      address_id: address.id,
      shipping_address: {
        full_name: address.full_name,
        phone: address.phone,
        address_line: address.address_line,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      },
      total_amount: totalPaise / 100,
    })
    .select("id")
    .single();
  if (orderErr || !order) return { ok: false, error: "Could not create order." };

  const { error: itemsErr } = await admin
    .from("order_items")
    .insert(lines.map((l) => ({ ...l, order_id: order.id })));
  if (itemsErr) {
    await admin.from("orders").delete().eq("id", order.id);
    return { ok: false, error: "Could not create order." };
  }

  // 7. Create the Razorpay order with OUR amount
  try {
    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    const rzpOrder = await rzp.orders.create({
      amount: totalPaise,
      currency: "INR",
      receipt: order.id,
      notes: { order_id: order.id },
    });

    await admin.from("orders").update({ razorpay_order_id: rzpOrder.id }).eq("id", order.id);
    return { ok: true, orderId: order.id, razorpayOrderId: rzpOrder.id, amount: totalPaise };
  } catch (e) {
      console.error("Razorpay error:", e);
    await admin
      .from("orders")
      .update({ payment_status: "failed", order_status: "cancelled" })
      .eq("id", order.id);
    return { ok: false, error: "Could not start payment. Try again." };
  }
}

type VerifyResult = { ok: true } | { ok: false; error: string };

export async function verifyPayment(
  orderId: string,
  razorpayOrderId: string,
  paymentId: string,
  signature: string
): Promise<VerifyResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please log in." };

  // The order must be this user's, and match the Razorpay order id
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id,payment_status,razorpay_order_id")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();
  if (!order || order.razorpay_order_id !== razorpayOrderId)
    return { ok: false, error: "Order not found." };

  // Razorpay signs "order_id|payment_id" with our secret. We recompute and compare
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpayOrderId}|${paymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
    return { ok: false, error: "Payment verification failed." };

  // Already paid (e.g. the webhook got there first): fine, nothing to do
  if (order.payment_status === "paid") return { ok: true };

  const done = await markOrderPaid(orderId, paymentId);
  return done ? { ok: true } : { ok: false, error: "Could not confirm order." };
}