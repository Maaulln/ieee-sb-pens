import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";
import { landingPublications } from "@/lib/landingPublications";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("landing_publications")
    .select("*")
    .eq("published", true)
    .order("year", { ascending: false });

  if (data && data.length > 0) {
    return NextResponse.json({ rows: data });
  }

  return NextResponse.json({
    rows: landingPublications.map((item, index) => ({
      id: `fallback-${index + 1}`,
      ...item,
      published: true,
    })),
  });
}
