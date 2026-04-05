import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

const DOC_ID = "main";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const snap = await adminDb().collection("landingOverview").doc(DOC_ID).get();
    if (!snap.exists) {
      return NextResponse.json({ data: null });
    }
    return NextResponse.json({ data: { id: snap.id, ...snap.data() } });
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

    await adminDb().collection("landingOverview").doc(DOC_ID).set(
      {
        ...body,
        bannerImages: normalizedBannerImages,
        bannerImage: normalizedBannerImages[0] || "",
        updatedAt: new Date().toISOString(),
        updatedBy: ctx.uid,
        updatedByName: ctx.profile.name,
        updatedByRole: ctx.profile.role,
      },
      { merge: true },
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
