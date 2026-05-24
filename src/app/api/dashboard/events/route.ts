import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const query = ctx.profile.role === "koor"
      ? supabaseAdmin.from("events").select("*").eq("division", ctx.profile.division || "")
      : supabaseAdmin.from("events").select("*");
    const { data: rows } = await query;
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
      title: string;
      type: string;
      date: string;
      description: string;
      published: boolean;
    };
    const payload = {
      title: String(body.title || "").trim(),
      type: String(body.type || ""),
      date: String(body.date || ""),
      description: String(body.description || "").trim(),
      division: ctx.profile.division || "",
      published: Boolean(body.published),
      createdAt: new Date().toISOString(),
    };
    const { data: row, error } = await supabaseAdmin.from("events").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
