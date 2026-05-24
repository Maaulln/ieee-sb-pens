import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("prestasi")
    .select("id, title, description, type, division, date, attachment")
    .order("date", { ascending: false });

  return NextResponse.json({ rows: data || [] });
}
