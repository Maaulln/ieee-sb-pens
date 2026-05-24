import { NextResponse } from "next/server";
import { supabasePublic as supabaseAdmin } from "@/lib/server/supabasePublic";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("public_members")
    .select("*")
    .order("name", { ascending: true });

  return NextResponse.json({ rows: data || [] });
}
