import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { assertKoor, assertKoorDivision, getRequestContext, toJsonError } from "@/lib/server/dashboardApi";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const targetRef = adminDb().collection("users").doc(id);
    const target = await targetRef.get();
    if (!target.exists) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));

    const body = (await req.json()) as {
      name: string;
      nrp: string;
      email: string;
      role: "anggota" | "koor";
    };

    const patch = {
      name: String(body.name || "").trim(),
      nrp: String(body.nrp || "").trim(),
      email: String(body.email || "").trim(),
      role: body.role === "koor" ? "koor" : "anggota",
      division: ctx.profile.division || "",
    };

    await targetRef.update(patch);
    await adminDb().collection("publicMembers").doc(id).set(
      {
        name: patch.name,
        role: patch.role === "koor" ? "Koordinator" : "Anggota",
        division: patch.division,
      },
      { merge: true },
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(req);
    assertKoor(ctx);
    const { id } = await params;
    const targetRef = adminDb().collection("users").doc(id);
    const target = await targetRef.get();
    if (!target.exists) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
    assertKoorDivision(ctx, String((target.data() as { division?: string }).division || ""));

    await targetRef.delete();
    await adminDb().collection("publicMembers").doc(id).delete();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toJsonError(error);
  }
}
