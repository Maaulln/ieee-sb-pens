import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const { data: target } = await supabaseAdmin.from("kas").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));

    const body = (await req.json()) as {
      type: "pemasukan" | "pengeluaran";
      amount: number;
      description: string;
      date: string;
    };

    await supabaseAdmin.from("kas").update({
      type: body.type === "pengeluaran" ? "pengeluaran" : "pemasukan",
      amount: Number(body.amount || 0),
      description: String(body.description || "").trim(),
      date: String(body.date || new Date().toISOString()),
      division: ctx.profile.division || "",
      createdBy: ctx.uid,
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
    const { data: target } = await supabaseAdmin.from("kas").select("division").eq("id", id).single();
    if (!target) return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String(target.division || ""));
    await supabaseAdmin.from("kas").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
