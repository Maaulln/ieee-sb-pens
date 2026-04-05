import { NextResponse } from "next/server";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { landingPublications } from "@/lib/landingPublications";

type PublicationRow = {
  id: string;
  title: string;
  type: string;
  year: string;
  href: string;
  published?: boolean;
};

export async function GET() {
  const snap = await adminDb().collection("landingPublications").get();
  const rows = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<PublicationRow, "id">) }))
    .filter((item) => item.published !== false)
    .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));

  if (rows.length > 0) {
    return NextResponse.json({ rows });
  }

  return NextResponse.json({
    rows: landingPublications.map((item, index) => ({
      id: `fallback-${index + 1}`,
      ...item,
      published: true,
    })),
  });
}
