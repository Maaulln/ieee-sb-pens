import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const { data: target } = await supabaseAdmin.from("kontribusi").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Kontribusi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

    const body = (await req.json()) as { hadir?: boolean; catatan?: string };
    const patch: Record<string, unknown> = {};
    if (body.hadir !== undefined) patch.hadir = Boolean(body.hadir);
    if (body.catatan !== undefined) patch.catatan = String(body.catatan || "");
    await supabaseAdmin.from("kontribusi").update(patch).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
