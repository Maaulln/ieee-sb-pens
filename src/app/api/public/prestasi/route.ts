import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("prestasi")
    .select("id, title, description, type, division, date, attachment")
    .order("date", { ascending: false });

  return NextResponse.json({ rows: data || [] });
}
