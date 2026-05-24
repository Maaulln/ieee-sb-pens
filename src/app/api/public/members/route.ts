import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/server/supabaseAdmin";

export async function GET() {
  const { data } = await supabaseAdmin
    .from("public_members")
    .select("*")
    .order("name", { ascending: true });

  return NextResponse.json({ rows: data || [] });
}
