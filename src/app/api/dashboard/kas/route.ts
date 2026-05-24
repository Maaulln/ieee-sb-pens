import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { data: rows } = await supabaseAdmin
      .from("kas")
      .select("*")
      .eq("division", ctx.profile.division || "")
      .order("date", { ascending: false });
    return NextResponse.json({ rows: rows || [] });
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
    const { data: row, error } = await supabaseAdmin.from("kas").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
