import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const { data: rows } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("division", ctx.profile.division || "");
    return NextResponse.json({ rows: (rows || []).map((r) => ({ ...r, docId: r.id })) });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const body = (await req.json()) as {
      name: string;
      nrp: string;
      email: string;
      role: "anggota" | "koor";
    };

    const payload = {
      name: String(body.name || "").trim(),
      nrp: String(body.nrp || "").trim(),
      email: String(body.email || "").trim(),
      role: body.role === "koor" ? "koor" : "anggota",
      division: ctx.profile.division || "",
      photoURL: "",
      createdAt: new Date().toISOString(),
    };

    const { data: newRow, error } = await supabaseAdmin
      .from("profiles")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    await supabaseAdmin.from("public_members").insert({
      id: newRow.id,
      name: payload.name,
      role: payload.role === "koor" ? "Koordinator" : "Anggota",
      division: payload.division,
      photoURL: "",
    });

    return NextResponse.json({ ok: true, id: newRow.id });
  } catch (error) {
    return toJsonError(error);
  }
}
