import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const ref = adminDb().collection("kas").doc(id);
    const target = await ref.get();
    if (!target.exists) return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));

    const body = (await req.json()) as {
      type: "pemasukan" | "pengeluaran";
      amount: number;
      description: string;
      date: string;
    };

    await ref.update({
      type: body.type === "pengeluaran" ? "pengeluaran" : "pemasukan",
      amount: Number(body.amount || 0),
      description: String(body.description || "").trim(),
      date: String(body.date || new Date().toISOString()),
      division: ctx.profile.division || "",
      createdBy: ctx.uid,
      createdAt: new Date().toISOString(),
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
    const ref = adminDb().collection("kas").doc(id);
    const target = await ref.get();
    if (!target.exists) return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));
    await ref.delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
