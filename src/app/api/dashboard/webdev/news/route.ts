import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { data: rows } = await supabaseAdmin
      .from("landing_news")
      .select("*")
      .order("date", { ascending: false });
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
      badge: string;
      title: string;
      description?: string;
      date: string;
      image?: string;
      images?: string[];
      published?: boolean;
    };

    const normalizedImages = Array.isArray(body.images)
      ? body.images.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 3)
      : body.image
        ? [String(body.image).trim()]
        : [];

    const payload = {
      badge: String(body.badge || "").trim() || "NEWS",
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      date: String(body.date || ""),
      images: normalizedImages,
      image: normalizedImages[0] || "",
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

    const { data: row, error } = await supabaseAdmin.from("landing_news").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
