import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertWebDevDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { id } = await params;
    const body = (await req.json()) as {
      badge?: string;
      title?: string;
      description?: string;
      date?: string;
      image?: string;
      images?: string[];
      published?: boolean;
    };

    const patch: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };
    if (body.badge !== undefined) patch.badge = String(body.badge || "").trim();
    if (body.title !== undefined) patch.title = String(body.title || "").trim();
    if (body.description !== undefined) patch.description = String(body.description || "").trim();
    if (body.date !== undefined) patch.date = String(body.date || "");
    if (body.images !== undefined) {
      const normalizedImages = Array.isArray(body.images)
        ? body.images.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 3)
        : [];
      patch.images = normalizedImages;
      patch.image = normalizedImages[0] || "";
    }
    if (body.image !== undefined) patch.image = String(body.image || "");
    if (body.published !== undefined) patch.published = Boolean(body.published);
    await supabaseAdmin.from("landing_news").update(patch).eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertWebDevDivision(ctx);
    const { id } = await params;
    await supabaseAdmin.from("landing_news").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
