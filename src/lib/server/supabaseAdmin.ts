import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!serviceRoleKey) {
  console.warn(
    "[supabaseAdmin] SUPABASE_SERVICE_ROLE_KEY is not set. Dashboard write operations will fail.",
  );
}

// Fall back to publishable key so module loads — dashboard writes will fail with RLS errors
const key = serviceRoleKey || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabaseAdmin = createClient(supabaseUrl, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});
