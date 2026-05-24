import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";

const DOC_ID = "main";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("landing_overview")
    .select("*")
    .eq("id", DOC_ID)
    .single();

  if (!data) {
    return NextResponse.json({ data: null });
  }

  const normalizedBannerImages = Array.isArray(data.bannerImages)
    ? (data.bannerImages as string[]).filter(Boolean).slice(0, 3)
    : data.bannerImage
      ? [data.bannerImage as string]
      : [];

  return NextResponse.json({
    data: {
      ...data,
      bannerImages: normalizedBannerImages,
      bannerImage: normalizedBannerImages[0] || data.bannerImage || "",
    },
  });
}
