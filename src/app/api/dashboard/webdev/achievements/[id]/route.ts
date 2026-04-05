import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { id } = await params;
    const body = (await req.json()) as {
      title?: string;
      year?: string;
      note?: string;
      published?: boolean;
    };

    const patch: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };
    if (body.title !== undefined) patch.title = String(body.title || "").trim();
    if (body.year !== undefined) patch.year = String(body.year || "").trim();
    if (body.note !== undefined) patch.note = String(body.note || "").trim();
    if (body.published !== undefined) patch.published = Boolean(body.published);
    await adminDb().collection("landingAchievements").doc(id).update(patch);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { id } = await params;
    await adminDb().collection("landingAchievements").doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
