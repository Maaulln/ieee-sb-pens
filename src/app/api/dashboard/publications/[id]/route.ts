import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

type PublicationPatch = {
  title?: string;
  type?: string;
  year?: string;
  href?: string;
  published?: boolean;
};

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const body = (await req.json()) as PublicationPatch;

    const patch: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
      updatedBy: ctx.uid,
      updatedByName: ctx.profile.name,
      updatedByRole: ctx.profile.role,
    };
    if (body.title !== undefined) patch.title = String(body.title || "").trim();
    if (body.type !== undefined) patch.type = String(body.type || "").trim();
    if (body.year !== undefined) patch.year = String(body.year || "").trim();
    if (body.href !== undefined) patch.href = String(body.href || "").trim();
    if (body.published !== undefined) patch.published = Boolean(body.published);

    await supabaseAdmin.from("landing_publications").update(patch).eq("id", id);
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
    await supabaseAdmin.from("landing_publications").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
