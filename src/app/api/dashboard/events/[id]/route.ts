import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const { data: target } = await supabaseAdmin.from("events").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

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
    await supabaseAdmin.from("events").update(patch).eq("id", id);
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
    const { data: target } = await supabaseAdmin.from("events").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));
    await supabaseAdmin.from("events").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
