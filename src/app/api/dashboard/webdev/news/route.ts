import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const snap = await adminDb().collection("landingNews").get();
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => Date.parse(String((b as { date?: string }).date || "")) - Date.parse(String((a as { date?: string }).date || "")));
    return NextResponse.json({ rows });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const body = (await req.json()) as {
      badge: string;
      title: string;
      description?: string;
      date: string;
      image?: string;
      images?: string[];
      published?: boolean;
    };

    const normalizedImages = Array.isArray(body.images)
      ? body.images.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 3)
      : body.image
        ? [String(body.image).trim()]
        : [];

    const payload = {
      badge: String(body.badge || "").trim() || "NEWS",
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      date: String(body.date || ""),
      images: normalizedImages,
      image: normalizedImages[0] || "",
      published: body.published !== false,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      createdBy: ctx.uid,
      createdByName: ctx.profile.name,
      createdByRole: ctx.profile.role,
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };

    const ref = await adminDb().collection("landingNews").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
