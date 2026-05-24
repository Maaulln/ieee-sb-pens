import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";
import { parseEventDate } from "@/lib/dashboard";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("events")
    .select("*")
    .eq("published", true);

  const rows = (data || []).sort(
    (a, b) =>
      parseEventDate(String(b.date || "")) - parseEventDate(String(a.date || "")),
  );

  return NextResponse.json({ rows });
}
