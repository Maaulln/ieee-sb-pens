import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const ref = adminDb().collection("events").doc(id);
    const target = await ref.get();
    if (!target.exists) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));

    const body = (await req.json()) as {
      title?: string;
      type?: string;
      date?: string;
      description?: string;
      published?: boolean;
    };
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.type !== undefined) patch.type = String(body.type);
    if (body.date !== undefined) patch.date = String(body.date);
    if (body.description !== undefined) patch.description = String(body.description);
    if (body.published !== undefined) patch.published = Boolean(body.published);
    patch.division = ctx.profile.division || "";
    await ref.update(patch);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const ref = adminDb().collection("events").doc(id);
    const target = await ref.get();
    if (!target.exists) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));
    await ref.delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
