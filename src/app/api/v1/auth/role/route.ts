import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/v1/auth/role — returns the signed-in user's profile and role.
 * Sample Route Handler showing the Milestone 1 API pattern: read the Supabase
 * session server-side, then query under RLS. Business endpoints follow this shape.
 */
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: { code: "unauthorized", message: "Not signed in" } }, { status: 401 });
  }
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, full_name, status")
    .eq("id", user.id)
    .single();
  if (error) {
    return NextResponse.json({ error: { code: "profile_not_found", message: error.message } }, { status: 404 });
  }
  return NextResponse.json(profile);
}
