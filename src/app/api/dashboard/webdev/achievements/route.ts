import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { data: rows } = await supabaseAdmin
      .from("landing_achievements")
      .select("*")
      .order("year", { ascending: false });
    return NextResponse.json({ rows: rows || [] });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const body = (await req.json()) as {
      title: string;
      year: string;
      note: string;
      published?: boolean;
    };

    const payload = {
      title: String(body.title || "").trim(),
      year: String(body.year || "").trim(),
      note: String(body.note || "").trim(),
      published: body.published !== false,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      createdBy: ctx.uid,
      createdByName: ctx.profile.name,
      createdByRole: ctx.profile.role,
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };

    const { data: row, error } = await supabaseAdmin.from("landing_achievements").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
