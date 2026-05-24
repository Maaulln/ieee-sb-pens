import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("landing_achievements")
    .select("*")
    .eq("published", true)
    .order("year", { ascending: false })
    .limit(6);

  return NextResponse.json({ rows: data || [] });
}
