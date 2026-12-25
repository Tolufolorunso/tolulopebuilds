import { NextResponse } from "next/server";
import { getAdminSessionResult } from "@/lib/auth/session";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const result = await getAdminSessionResult();

  if (result.status === "unavailable") {
    return NextResponse.json(
      { authenticated: false, error: result.message },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  if (result.status !== "authenticated") {
    return NextResponse.json(
      { authenticated: false },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      admin: {
        id: result.admin.adminId,
        email: result.admin.email,
        displayName: result.admin.displayName,
        role: result.admin.role,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
