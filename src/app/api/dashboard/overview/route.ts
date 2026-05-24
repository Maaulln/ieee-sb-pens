import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);

    if (ctx.profile.role === "koor") {
      const division = ctx.profile.division || "";
      const [usersRes, kasRes, eventsRes, prestasiRes] = await Promise.all([
        supabaseAdmin.from("profiles").select("*").eq("division", division),
        supabaseAdmin.from("kas").select("*").eq("division", division),
        supabaseAdmin.from("events").select("*").eq("division", division),
        supabaseAdmin.from("prestasi").select("*").eq("division", division),
      ]);

      const kasRows = kasRes.data || [];
      const eventsRows = eventsRes.data || [];

      const saldoKas = kasRows.reduce((sum, row) => {
        return row.type === "pemasukan" ? sum + Number(row.amount || 0) : sum - Number(row.amount || 0);
      }, 0);

      const now = Date.now();
      const eventAktif = eventsRows.filter((row) => {
        const parsed = Date.parse(String(row.date || ""));
        return Number.isNaN(parsed) ? true : parsed >= now;
      }).length;

      const usersRows = usersRes.data || [];
      const divisionBreakdown = usersRows.reduce<Record<string, number>>((acc, row) => {
        const div = String(row.division || "Tanpa Divisi");
        acc[div] = (acc[div] || 0) + 1;
        return acc;
      }, {});

      return NextResponse.json({
        role: "koor",
        totalAnggota: usersRows.length,
        saldoKas,
        eventAktif,
        totalPrestasi: (prestasiRes.data || []).length,
        totalEvents: eventsRows.length,
        publishedEvents: eventsRows.filter((r) => Boolean(r.published)).length,
        totalTransaksiKas: kasRows.length,
        divisionBreakdown,
      });
    }

    const [kontribusiRes, prestasiRes] = await Promise.all([
      supabaseAdmin.from("kontribusi").select("id").eq("userId", ctx.uid),
      supabaseAdmin.from("prestasi").select("id").contains("members", [ctx.uid]),
    ]);

    return NextResponse.json({
      role: "anggota",
      joinedEvents: (kontribusiRes.data || []).length,
      personalAchievements: (prestasiRes.data || []).length,
      profile: ctx.profile,
    });
  } catch (error) {
    return toJsonError(error);
  }
}
