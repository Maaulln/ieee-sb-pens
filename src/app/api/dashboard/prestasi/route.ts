import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const query = ctx.profile.role === "koor"
      ? supabaseAdmin.from("prestasi").select("*").eq("division", ctx.profile.division || "")
      : supabaseAdmin.from("prestasi").select("*");
    const { data: items } = await query;

    if (ctx.profile.role === "koor") {
      const { data: usersData } = await supabaseAdmin
        .from("profiles")
        .select("*")
        .eq("division", ctx.profile.division || "");
      const users = (usersData || []).map((r) => ({ ...r, uid: r.id }));
      return NextResponse.json({ items: items || [], users });
    }

    return NextResponse.json({ items: items || [], users: [] });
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
      description: string;
      type: "individual" | "tim";
      members: string[];
      date: string;
      attachment?: string;
    };

    const payload = {
      title: String(body.title || "").trim(),
      description: String(body.description || "").trim(),
      type: body.type === "tim" ? "tim" : "individual",
      members: Array.isArray(body.members) ? body.members : [],
      division: ctx.profile.division || "",
      date: String(body.date || ""),
      attachment: String(body.attachment || ""),
      createdAt: new Date().toISOString(),
    };
    const { data: row, error } = await supabaseAdmin.from("prestasi").insert(payload).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    return toJsonError(error);
  }
}
