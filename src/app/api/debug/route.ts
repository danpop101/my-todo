import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export const runtime = "edge";
export const dynamic = "force-dynamic";

import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const supabaseCookieNames = allCookies
    .filter((c) => c.name.includes("sb-") || c.name.includes("supabase"))
    .map((c) => c.name);

  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return NextResponse.json({
    user: user ? { id: user.id, email: user.email } : null,
    profile,
    cookieCount: allCookies.length,
    supabaseCookies: supabaseCookieNames,
  });
}
