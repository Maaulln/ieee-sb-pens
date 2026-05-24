import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const body = (await req.json()) as { name?: string; photoURL?: string };
    const patch: Record<string, unknown> = {};
    if (body.name !== undefined) patch.name = String(body.name || "").trim();
    if (body.photoURL !== undefined) patch.photoURL = String(body.photoURL || "");
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Tidak ada perubahan." }, { status: 400 });
    }

    await supabaseAdmin.from("profiles").update(patch).eq("id", ctx.uid);
    await supabaseAdmin.from("public_members").upsert({
      id: ctx.uid,
      ...(body.name !== undefined ? { name: String(body.name || "").trim() } : {}),
      ...(body.photoURL !== undefined ? { photoURL: String(body.photoURL || "") } : {}),
      role: ctx.profile.role === "koor" ? "Koordinator" : "Anggota",
      division: ctx.profile.division || "",
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
