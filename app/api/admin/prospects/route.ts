import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  createAdminProspect,
  DuplicateProspectError,
  listAdminProspects,
} from "@/lib/db/queries/admin-prospects";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  adminProspectsQuerySchema,
  createProspectSchema,
  extractProspectFieldErrors,
  MAX_ADMIN_PROSPECT_BODY_BYTES,
} from "@/lib/validation/admin-prospects";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const parsed = adminProspectsQuerySchema.safeParse({
    q: searchParams.get("q") ?? undefined,
    status: searchParams.get("status") || undefined,
    category: searchParams.get("category") || undefined,
    sort: searchParams.get("sort") || undefined,
    page: searchParams.get("page") || undefined,
    pageSize: searchParams.get("pageSize") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid filter parameters." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await listAdminProspects(parsed.data);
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
      { success: false, error: "We couldn't load this information. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  let rawBody: string;
  try {
    rawBody = await readUtf8BodyWithLimit(request, MAX_ADMIN_PROSPECT_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { success: false, error: "Request is too large." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = createProspectSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the highlighted prospect fields.",
        fieldErrors: extractProspectFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const prospect = await createAdminProspect(auth.admin.adminId, parsed.data);
    return NextResponse.json(
      { success: true, prospect },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof DuplicateProspectError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    if (error instanceof DatabaseUnavailableError) {
      return NextResponse.json(
        { success: false, error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "We couldn't save this prospect right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
