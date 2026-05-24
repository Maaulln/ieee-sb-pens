import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const { data: target } = await supabaseAdmin.from("profiles").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

    const body = (await req.json()) as {
      name: string;
      nrp: string;
      email: string;
      role: "anggota" | "koor";
    };

    const patch = {
      name: String(body.name || "").trim(),
      nrp: String(body.nrp || "").trim(),
      email: String(body.email || "").trim(),
      role: body.role === "koor" ? "koor" : "anggota",
      division: ctx.profile.division || "",
    };

    await supabaseAdmin.from("profiles").update(patch).eq("id", id);
    await supabaseAdmin.from("public_members").upsert({
      id,
      name: patch.name,
      role: patch.role === "koor" ? "Koordinator" : "Anggota",
      division: patch.division,
    });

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
    const { data: target } = await supabaseAdmin.from("profiles").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

    await supabaseAdmin.from("profiles").delete().eq("id", id);
    await supabaseAdmin.from("public_members").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
