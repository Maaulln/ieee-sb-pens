import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

type PublicationPayload = {
  title?: string;
  type?: string;
  year?: string;
  href?: string;
  published?: boolean;
};

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { data: rows } = await supabaseAdmin
      .from("landing_publications")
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
    assertKoor(ctx);
    const body = (await req.json()) as PublicationPayload;

    const payload = {
      title: String(body.title || "").trim(),
      type: String(body.type || "").trim(),
      year: String(body.year || "").trim(),
      href: String(body.href || "").trim() || "#",
      published: body.published !== false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: ctx.uid,
      createdByName: ctx.profile.name,
      createdByRole: ctx.profile.role,
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };

    const { data: row, error } = await supabaseAdmin.from("landing_publications").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
