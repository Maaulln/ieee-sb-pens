import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const ref = adminDb().collection("kontribusi").doc(id);
    const target = await ref.get();
    if (!target.exists) return NextResponse.json({ error: "Kontribusi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));

    const body = (await req.json()) as { hadir?: boolean; catatan?: string };
    const patch: Record<string, unknown> = {};
    if (body.hadir !== undefined) patch.hadir = Boolean(body.hadir);
    if (body.catatan !== undefined) patch.catatan = String(body.catatan || "");
    await ref.update(patch);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
