import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";

export async function GET() {
  const snap = await adminDb().collection("landingAchievements").where("published", "==", true).get();
  const rows = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String((b as { year?: string }).year || "").localeCompare(String((a as { year?: string }).year || "")))
    .slice(0, 6);
  return NextResponse.json({ rows });
}
