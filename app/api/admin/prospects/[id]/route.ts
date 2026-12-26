import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  deleteAdminProspect,
  DuplicateProspectError,
  getAdminProspectById,
  updateAdminProspect,
} from "@/lib/db/queries/admin-prospects";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  extractProspectFieldErrors,
  MAX_ADMIN_PROSPECT_BODY_BYTES,
  PROSPECT_ID_SCHEMA,
  updateProspectSchema,
} from "@/lib/validation/admin-prospects";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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
    const prospect = await getAdminProspectById(id);
    if (!prospect) {
      return NextResponse.json(
        { success: false, error: "Prospect not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: true, prospect },
      { status: 200, headers: NO_STORE_HEADERS }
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
      { success: false, error: "We couldn't load this information. Please try again." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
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

  const parsed = updateProspectSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the highlighted fields.",
        fieldErrors: extractProspectFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const prospect = await updateAdminProspect(auth.admin.adminId, id, parsed.data);
    if (!prospect) {
      return NextResponse.json(
        { success: false, error: "Prospect not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: true, prospect },
      { status: 200, headers: NO_STORE_HEADERS }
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
      { success: false, error: "We couldn't update this prospect right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(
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
    const deleted = await deleteAdminProspect(auth.admin.adminId, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Prospect not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: true },
      { status: 200, headers: NO_STORE_HEADERS }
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
      { success: false, error: "We couldn't delete this prospect right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
