import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";

export async function GET() {
  const { data: rows } = await supabaseAdmin
    .from("landing_news")
    .select("*")
    .eq("published", true)
    .order("date", { ascending: false });

  const normalized = (rows || []).map((row) => {
    const normalizedImages = Array.isArray(row.images)
      ? (row.images as string[]).filter(Boolean).slice(0, 3)
      : row.image
        ? [row.image as string]
        : [];
    return { ...row, images: normalizedImages, image: normalizedImages[0] || row.image || "" };
  });

  return NextResponse.json({ rows: normalized });
}
