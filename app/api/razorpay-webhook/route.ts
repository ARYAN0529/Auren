import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { markOrderPaid } from "@/lib/payments";

export async function POST(request: Request) {
  // Raw text, not request.json(): the signature is calculated on the exact original body
  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  // Anyone can POST to this URL, so prove the message came from Razorpay
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Bad body" }, { status: 400 });
  }

  if (event.event === "payment.captured") {
    const payment = event.payload.payment.entity;
    const admin = createAdminClient();

    const { data: order } = await admin
      .from("orders")
      .select("id,total_amount")
      .eq("razorpay_order_id", payment.order_id)
      .single();

    // Amount paid must match what WE calculated (both in paise)
    if (order && payment.amount === Math.round(Number(order.total_amount) * 100)) {
      const ok = await markOrderPaid(order.id, payment.id);
      // 500 makes Razorpay retry later
      if (!ok) return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }
  }

  // Always answer 200 for events we don't care about, so Razorpay stops retrying
  return NextResponse.json({ received: true });
}