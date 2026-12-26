import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  AlreadyConvertedProspectError,
  convertProspectToEnquiry,
  MissingProspectEmailError,
} from "@/lib/db/queries/admin-prospects";
import { assertSameOrigin } from "@/lib/security/origin";
import { PROSPECT_ID_SCHEMA } from "@/lib/validation/admin-prospects";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!PROSPECT_ID_SCHEMA.safeParse(id).success) {
    return NextResponse.json(
      { success: false, error: "Invalid prospect identifier." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const converted = await convertProspectToEnquiry(auth.admin.adminId, id);
    if (!converted) {
      return NextResponse.json(
        { success: false, error: "Prospect not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: true, ...converted },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof MissingProspectEmailError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (error instanceof AlreadyConvertedProspectError) {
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
      { success: false, error: "We couldn't convert this prospect right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
