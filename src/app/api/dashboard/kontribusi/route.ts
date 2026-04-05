import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);

    if (ctx.profile.role === "koor") {
      const division = ctx.profile.division || "";
      const [eventsSnap, usersSnap, kontribusiSnap] = await Promise.all([
        adminDb().collection("events").where("division", "==", division).get(),
        adminDb().collection("users").where("division", "==", division).get(),
        adminDb().collection("kontribusi").where("division", "==", division).get(),
      ]);
      return NextResponse.json({
        events: eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
        users: usersSnap.docs.map((d) => ({ uid: d.id, ...d.data() })),
        rows: kontribusiSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      });
    }

    const [eventsSnap, kontribusiSnap] = await Promise.all([
      adminDb().collection("events").get(),
      adminDb().collection("kontribusi").where("userId", "==", ctx.uid).get(),
    ]);

    return NextResponse.json({
      events: eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      users: [
        {
          ...ctx.profile,
        },
      ],
      rows: kontribusiSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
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

    const existing = await adminDb()
      .collection("kontribusi")
      .where("division", "==", ctx.profile.division || "")
      .where("eventId", "==", String(body.eventId || ""))
      .where("userId", "==", String(body.userId || ""))
      .limit(1)
      .get();

    if (!existing.empty) {
      await existing.docs[0]!.ref.update({
        hadir: Boolean(body.hadir),
        catatan: String(body.catatan || ""),
      });
      return NextResponse.json({ ok: true, id: existing.docs[0]!.id, mode: "update" });
    }

    const ref = await adminDb().collection("kontribusi").add({
      eventId: String(body.eventId || ""),
      userId: String(body.userId || ""),
      division: ctx.profile.division || "",
      hadir: Boolean(body.hadir),
      catatan: String(body.catatan || ""),
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, id: ref.id, mode: "create" });
  } catch (error) {
    return toJsonError(error);
  }
}
