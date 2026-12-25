import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import { listAdminEnquiries } from "@/lib/db/queries/admin-enquiries";
import { adminEnquiriesQuerySchema } from "@/lib/validation/admin-enquiries";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = {
    q: searchParams.get("q") ?? undefined,
    status: searchParams.get("status") || undefined,
    service: searchParams.get("service") || undefined,
    from: searchParams.get("from") || undefined,
    to: searchParams.get("to") || undefined,
    sort: searchParams.get("sort") || undefined,
    page: searchParams.get("page") || undefined,
    pageSize: searchParams.get("pageSize") || undefined,
  };

  const parsed = adminEnquiriesQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid filter parameters." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await listAdminEnquiries(parsed.data);
    return NextResponse.json(
      { success: true, ...result },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return NextResponse.json(
        { success: false, error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: "We couldn’t load this information. Please try again.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
