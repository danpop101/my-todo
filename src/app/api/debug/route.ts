import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";

export const runtime = "edge";
export const dynamic = "force-dynamic";

import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  const cookieHeader = request.headers.get("cookie") || "";

  return NextResponse.json({
    cookieCount: allCookies.length,
    cookieHeader: cookieHeader.substring(0, 200),
    cookieNames: allCookies.map((c) => c.name),
  });
}
