import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";

const DOC_ID = "main";

export async function GET() {
  const snap = await adminDb().collection("landingOverview").doc(DOC_ID).get();
  if (!snap.exists) {
    return NextResponse.json({ data: null });
  }
  const data = snap.data() as { bannerImage?: string; bannerImages?: string[] };
  const normalizedBannerImages = Array.isArray(data.bannerImages)
    ? data.bannerImages.filter(Boolean).slice(0, 3)
    : data.bannerImage
      ? [data.bannerImage]
      : [];
  return NextResponse.json({
    data: {
      id: snap.id,
      ...data,
      bannerImages: normalizedBannerImages,
      bannerImage: normalizedBannerImages[0] || data.bannerImage || "",
    },
  });
}
