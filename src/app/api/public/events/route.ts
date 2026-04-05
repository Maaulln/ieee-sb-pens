import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { parseEventDate } from "@/lib/dashboard";

export async function GET() {
  const snap = await adminDb().collection("events").where("published", "==", true).get();
  const rows = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => parseEventDate(String((b as { date?: string }).date || "")) - parseEventDate(String((a as { date?: string }).date || "")));
  return NextResponse.json({ rows });
}
