import { NextResponse } from "next/server";
import { cloudhikeSignOut } from "@/lib/auth/cloudhike";
import {
  ADMIN_SESSION_COOKIE_NAME,
  getAdminSessionCookieOptions,
  readAdminSessionToken,
} from "@/lib/auth/cookie";
import { assertSameOrigin } from "@/lib/security/origin";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const token = await readAdminSessionToken();
  if (token) {
    await cloudhikeSignOut(token);
  }

  const response = NextResponse.json(
    { success: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  response.cookies.set(
    ADMIN_SESSION_COOKIE_NAME,
    "",
    getAdminSessionCookieOptions(0)
  );

  return response;
}
