import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/auth/supabase";
import { assertSameOrigin } from "@/lib/security/origin";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  let routeAuth = null;
  try {
    routeAuth = await createSupabaseRouteClient();
    await routeAuth.supabase.auth.signOut();
  } catch {
    // Best-effort remote revocation; always clear local cookies below.
  }

  const response = NextResponse.json(
    { success: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  if (routeAuth) {
    routeAuth.clearAuthCookies(response);
  }

  return response;
}
