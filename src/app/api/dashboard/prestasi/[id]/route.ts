import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const { data: target } = await supabaseAdmin.from("prestasi").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Prestasi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

    const body = (await req.json()) as {
      title: string;
      description: string;
      type: "individual" | "tim";
      members: string[];
      date: string;
      attachment?: string;
    };
    await supabaseAdmin.from("prestasi").update({
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      type: body.type === "tim" ? "tim" : "individual",
      members: Array.isArray(body.members) ? body.members : [],
      date: String(body.date || ""),
      attachment: String(body.attachment || ""),
      division: ctx.profile.division || "",
      createdAt: new Date().toISOString(),
    }).eq("id", id);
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
    const { data: target } = await supabaseAdmin.from("prestasi").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Prestasi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));
    await supabaseAdmin.from("prestasi").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
