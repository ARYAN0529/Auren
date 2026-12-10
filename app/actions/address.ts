"use server"; //  server
// zod se validate kar rahi hai
//save , get and delete kar rahi hai addresss se supabase se function yaha par ha


import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Server-side rules. Browser checks can be bypassed, these can't.
const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  line1: z.string().trim().min(3, "Enter your street address").max(200),
  line2: z.string().trim().max(200),
  city: z.string().trim().min(2, "Enter your city").max(100),
  state: z.string().trim().min(2, "Enter your state").max(100),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
});

type Result = { ok: true; addressId: string } | { ok: false; error: string };

export type SavedAddress = {
  id: string;
  full_name: string;
  phone: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
};

export async function saveAddress(formData: FormData): Promise<Result> {
  // 1. Must be logged in. user_id comes from the session, never from the form
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please log in to continue." };

  // 2. Validate the raw form values
  const parsed = schema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    line1: formData.get("address-line1") ?? "",
    line2: formData.get("address-line2") ?? "",
    city: formData.get("city") ?? "",
    state: formData.get("state") ?? "",
    pincode: formData.get("pincode") ?? "",
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;

  // 3. First address a user saves becomes their default
  const { count } = await supabase
    .from("addresses")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  // 4. Insert. line1 + line2 merge into the single address_line column
  const { data: row, error } = await supabase
    .from("addresses")
    .insert({
      user_id: user.id,
      full_name: d.name,
      phone: d.phone,
      address_line: [d.line1, d.line2].filter(Boolean).join(", "),
      city: d.city,
      state: d.state,
      pincode: d.pincode,
      is_default: count === 0,
    })
    .select("id")
    .single();

  if (error) return { ok: false, error: "Could not save address. Try again." };
  return { ok: true, addressId: row.id };
}

// Returns only the logged-in user's addresses, default first
export async function getAddresses(): Promise<SavedAddress[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("addresses")
    .select("id,full_name,phone,address_line,city,state,pincode,is_default")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return data ?? [];
}

export async function deleteAddress(id: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please log in." };

  // .eq("user_id") means you can only delete your own rows
  const { data: deleted, error } = await supabase
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("is_default")
    .single();
  if (error) return { ok: false, error: "Could not delete address." };

  // If the default was deleted, make the newest remaining address the default
  if (deleted.is_default) {
    const { data: next } = await supabase
      .from("addresses")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (next) {
      await supabase.from("addresses").update({ is_default: true }).eq("id", next.id);
    }
  }
  return { ok: true };
}