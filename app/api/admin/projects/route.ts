import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  createAdminProject,
  DuplicateProjectSlugError,
  listAdminProjects,
} from "@/lib/db/queries/admin-projects";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  adminProjectsQuerySchema,
  createProjectSchema,
  MAX_ADMIN_PROJECT_BODY_BYTES,
} from "@/lib/validation/admin-projects";
import { extractFieldErrors } from "@/lib/validation/contact";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(request: Request) {
  const auth = await requireAdminApiSession();
  if (!auth.ok) {
    return auth.response;
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = {
    q: searchParams.get("q") ?? undefined,
    projectType: searchParams.get("projectType") || undefined,
    category: searchParams.get("category") || undefined,
    published: searchParams.get("published") || undefined,
    sort: searchParams.get("sort") || undefined,
    page: searchParams.get("page") || undefined,
    pageSize: searchParams.get("pageSize") || undefined,
  };

  const parsed = adminProjectsQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid filter parameters." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await listAdminProjects(parsed.data);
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

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) {
    return auth.response;
  }

  let rawBody: string;
  try {
    rawBody = await readUtf8BodyWithLimit(request, MAX_ADMIN_PROJECT_BODY_BYTES);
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

  const parsed = createProjectSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the project details below.",
        fieldErrors: extractFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await createAdminProject(auth.admin.adminId, parsed.data);
    return NextResponse.json(
      { success: true, ...result },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof DuplicateProjectSlugError) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
          fieldErrors: { slug: "This slug is already in use." },
        },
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
      {
        success: false,
        error: "We couldn’t save your changes right now. Please try again.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
