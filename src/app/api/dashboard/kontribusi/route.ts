import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);

    if (ctx.profile.role === "koor") {
      const division = ctx.profile.division || "";
      const [eventsRes, usersRes, kontribusiRes] = await Promise.all([
        supabaseAdmin.from("events").select("*").eq("division", division),
        supabaseAdmin.from("profiles").select("*").eq("division", division),
        supabaseAdmin.from("kontribusi").select("*").eq("division", division),
      ]);
      return NextResponse.json({
        events: eventsRes.data || [],
        users: (usersRes.data || []).map((r) => ({ ...r, uid: r.id })),
        rows: kontribusiRes.data || [],
      });
    }

    const [eventsRes, kontribusiRes] = await Promise.all([
      supabaseAdmin.from("events").select("*"),
      supabaseAdmin.from("kontribusi").select("*").eq("userId", ctx.uid),
    ]);

    return NextResponse.json({
      events: eventsRes.data || [],
      users: [{ ...ctx.profile }],
      rows: kontribusiRes.data || [],
    });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const body = (await req.json()) as {
      eventId: string;
      userId: string;
      hadir: boolean;
      catatan: string;
    };

    const { data: existing } = await supabaseAdmin
      .from("kontribusi")
      .select("id")
      .eq("division", ctx.profile.division || "")
      .eq("eventId", String(body.eventId || ""))
      .eq("userId", String(body.userId || ""))
      .limit(1)
      .single();

    if (existing) {
      await supabaseAdmin.from("kontribusi").update({
        hadir: Boolean(body.hadir),
        catatan: String(body.catatan || ""),
      }).eq("id", existing.id);
      return NextResponse.json({ ok: true, id: existing.id, mode: "update" });
    }

    const { data: row, error } = await supabaseAdmin.from("kontribusi").insert({
      eventId: String(body.eventId || ""),
      userId: String(body.userId || ""),
      division: ctx.profile.division || "",
      hadir: Boolean(body.hadir),
      catatan: String(body.catatan || ""),
      createdAt: new Date().toISOString(),
    }).select("id").single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, id: row.id, mode: "create" });
  } catch (error) {
    return toJsonError(error);
  }
}
