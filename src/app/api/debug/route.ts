import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export const runtime = "edge";
export const dynamic = "force-dynamic";

export async function GET() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return NextResponse.json({
    user: user ? { id: user.id, email: user.email } : null,
    profile,
  });
}
