import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const snap = await adminDb().collection("kas").where("division", "==", ctx.profile.division || "").get();
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => Date.parse(String((b as { date?: string }).date || "")) - Date.parse(String((a as { date?: string }).date || "")));
    return NextResponse.json({ rows });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const body = (await req.json()) as {
      type: "pemasukan" | "pengeluaran";
      amount: number;
      description: string;
      date: string;
    };

    const payload = {
      type: body.type === "pengeluaran" ? "pengeluaran" : "pemasukan",
      amount: Number(body.amount || 0),
      description: String(body.description || "").trim(),
      date: String(body.date || new Date().toISOString()),
      division: ctx.profile.division || "",
      createdBy: ctx.uid,
      createdAt: new Date().toISOString(),
    };
    const ref = await adminDb().collection("kas").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
