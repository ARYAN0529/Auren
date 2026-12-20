import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// What each kind of upload is allowed to be
const LIMITS: Record<"image" | "video", { types: string[]; maxBytes: number; formats: string }> = {
  image: {
    types: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 5 * 1024 * 1024, // 5 MB
    formats: "jpg,jpeg,png,webp",
  },
  video: {
    types: ["video/mp4", "video/webm"],
    maxBytes: 50 * 1024 * 1024, // 50 MB
    formats: "mp4,webm",
  },
};

const schema = z.object({
  kind: z.enum(["image", "video"]),
  type: z.string(),
  size: z.number().positive(),
});

export async function POST(request: Request) {
  // 1. Admin only. Checked here, not just on the page, because API routes are public URLs
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin")
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  // 2. Validate what the browser says it will upload
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Bad request." }, { status: 400 });

  const { kind, type, size } = parsed.data;
  const rule = LIMITS[kind];
  if (!rule.types.includes(type))
    return NextResponse.json({ error: "File type not allowed." }, { status: 400 });
  if (size > rule.maxBytes)
    return NextResponse.json({ error: "File is too large." }, { status: 400 });

  // 3. Sign. Cloudinary rejects the upload if any signed value is changed
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "auren/products";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, allowed_formats: rule.formats },
    process.env.CLOUDINARY_API_SECRET!
  );

  return NextResponse.json({
    cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder,
    allowedFormats: rule.formats,
  });
}