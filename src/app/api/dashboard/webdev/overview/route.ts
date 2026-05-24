import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

const DOC_ID = "main";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { data } = await supabaseAdmin.from("landing_overview").select("*").eq("id", DOC_ID).single();
    if (!data) {
      return NextResponse.json({ data: null });
    }
    return NextResponse.json({ data });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const body = (await req.json()) as Record<string, unknown> & { bannerImage?: string; bannerImages?: string[] };
    const normalizedBannerImages = Array.isArray(body.bannerImages)
      ? body.bannerImages.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 3)
      : body.bannerImage
        ? [String(body.bannerImage).trim()]
        : [];

    await supabaseAdmin.from("landing_overview").upsert({
      id: DOC_ID,
      ...body,
      bannerImages: normalizedBannerImages,
      bannerImage: normalizedBannerImages[0] || "",
      updatedAt: new Date().toISOString(),
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
