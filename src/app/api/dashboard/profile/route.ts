import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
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

    await adminDb().collection("users").doc(ctx.uid).set(patch, { merge: true });
    await adminDb().collection("publicMembers").doc(ctx.uid).set(
      {
        ...(body.name !== undefined ? { name: String(body.name || "").trim() } : {}),
        ...(body.photoURL !== undefined ? { photoURL: String(body.photoURL || "") } : {}),
        role: ctx.profile.role === "koor" ? "Koordinator" : "Anggota",
        division: ctx.profile.division || "",
      },
      { merge: true },
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
