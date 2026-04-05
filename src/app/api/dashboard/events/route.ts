import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const queryRef =
      ctx.profile.role === "koor"
        ? adminDb().collection("events").where("division", "==", ctx.profile.division || "")
        : adminDb().collection("events");
    const snap = await queryRef.get();
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ rows });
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
      type: string;
      date: string;
      description: string;
      published: boolean;
    };
    const payload = {
      title: String(body.title || "").trim(),
      type: String(body.type || ""),
      date: String(body.date || ""),
      description: String(body.description || "").trim(),
      division: ctx.profile.division || "",
      published: Boolean(body.published),
      createdAt: new Date().toISOString(),
    };
    const ref = await adminDb().collection("events").add(payload);
    return NextResponse.json({ ok: true, id: ref.id });
  } catch (error) {
    return toJsonError(error);
  }
}
