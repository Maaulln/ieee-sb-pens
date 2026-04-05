import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const snap = await adminDb().collection("landingAchievements").get();
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String((b as { year?: string }).year || "").localeCompare(String((a as { year?: string }).year || "")));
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
      title: string;
      year: string;
      note: string;
      published?: boolean;
    };

    const payload = {
      title: String(body.title || "").trim(),
      year: String(body.year || "").trim(),
      note: String(body.note || "").trim(),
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

    const ref = await adminDb().collection("landingAchievements").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
