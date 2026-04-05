import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";

export async function GET() {
  const snap = await adminDb().collection("publicMembers").get();
  const rows = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String((a as { name?: string }).name || "").localeCompare(String((b as { name?: string }).name || "")));
  return NextResponse.json({ rows });
}
