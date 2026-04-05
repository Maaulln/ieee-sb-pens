import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";

export async function GET() {
  const snap = await adminDb().collection("landingNews").where("published", "==", true).get();
  const rows = snap.docs
    .map((d) => {
      const data = d.data() as { image?: string; images?: string[] };
      const normalizedImages = Array.isArray(data.images)
        ? data.images.filter(Boolean).slice(0, 3)
        : data.image
          ? [data.image]
          : [];
      return { id: d.id, ...data, images: normalizedImages, image: normalizedImages[0] || data.image || "" };
    })
    .sort((a, b) => Date.parse(String((b as { date?: string }).date || "")) - Date.parse(String((a as { date?: string }).date || "")));
  return NextResponse.json({ rows });
}
