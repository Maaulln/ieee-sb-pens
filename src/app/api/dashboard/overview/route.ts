import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);

    if (ctx.profile.role === "koor") {
      const division = ctx.profile.division || "";
      const [usersSnap, kasSnap, eventsSnap, prestasiSnap] = await Promise.all([
        adminDb().collection("users").where("division", "==", division).get(),
        adminDb().collection("kas").where("division", "==", division).get(),
        adminDb().collection("events").where("division", "==", division).get(),
        adminDb().collection("prestasi").where("division", "==", division).get(),
      ]);

      const saldoKas = kasSnap.docs.reduce((sum, d) => {
        const data = d.data() as { type: string; amount: number };
        return data.type === "pemasukan" ? sum + Number(data.amount || 0) : sum - Number(data.amount || 0);
      }, 0);

      const now = Date.now();
      const eventAktif = eventsSnap.docs.filter((d) => {
        const date = String((d.data() as { date?: string }).date || "");
        const parsed = Date.parse(date);
        return Number.isNaN(parsed) ? true : parsed >= now;
      }).length;

      const divisionBreakdown = usersSnap.docs.reduce<Record<string, number>>((acc, d) => {
        const div = String((d.data() as { division?: string }).division || "Tanpa Divisi");
        acc[div] = (acc[div] || 0) + 1;
        return acc;
      }, {});

      return NextResponse.json({
        role: "koor",
        totalAnggota: usersSnap.size,
        saldoKas,
        eventAktif,
        totalPrestasi: prestasiSnap.size,
        totalEvents: eventsSnap.size,
        publishedEvents: eventsSnap.docs.filter((d) => Boolean((d.data() as { published?: boolean }).published)).length,
        totalTransaksiKas: kasSnap.size,
        divisionBreakdown,
      });
    }

    const [kontribusiSnap, prestasiSnap] = await Promise.all([
      adminDb().collection("kontribusi").where("userId", "==", ctx.uid).get(),
      adminDb().collection("prestasi").where("members", "array-contains", ctx.uid).get(),
    ]);

    return NextResponse.json({
      role: "anggota",
      joinedEvents: kontribusiSnap.size,
      personalAchievements: prestasiSnap.size,
      profile: ctx.profile,
    });
  } catch (error) {
    return toJsonError(error);
  }
}
