import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function GET(req: NextRequest) {
  try {
    const ctx = await getRequestContext(req);
    const snap = await adminDb().collection("users").where("division", "==", ctx.profile.division || "").get();
    const rows = snap.docs.map((d) => ({ docId: d.id, ...d.data() }));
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

    const docRef = await adminDb().collection("users").add(payload);
    await adminDb().collection("publicMembers").doc(docRef.id).set({
      name: payload.name,
      role: payload.role === "koor" ? "Koordinator" : "Anggota",
      division: payload.division,
      photoURL: "",
    });

    return NextResponse.json({ ok: true, id: docRef.id });
  } catch (error) {
    return toJsonError(error);
  }
}
