import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { SITE_SETTINGS_CACHE_TAG } from "@/lib/config/site-settings";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  getAdminSiteSettings,
  updateAdminSiteSettings,
} from "@/lib/db/queries/admin-settings";
import { isResendConfigured } from "@/lib/email/resend";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  extractSettingsFieldErrors,
  MAX_ADMIN_SETTINGS_BODY_BYTES,
  updateSiteSettingsSchema,
} from "@/lib/validation/admin-settings";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const auth = await requireAdminApiSession();
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const snapshot = await getAdminSiteSettings();
    return NextResponse.json(
      {
        success: true,
        ...snapshot,
        emailNotificationsConfigured: isResendConfigured(),
      },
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
        error: "We couldn't load this information. Please try again.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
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
    rawBody = await readUtf8BodyWithLimit(request, MAX_ADMIN_SETTINGS_BODY_BYTES);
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

  const parsed = updateSiteSettingsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the highlighted settings fields and try again.",
        fieldErrors: extractSettingsFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const settings = await updateAdminSiteSettings(auth.admin.adminId, parsed.data);
    revalidateTag(SITE_SETTINGS_CACHE_TAG, { expire: 0 });
    return NextResponse.json(
      {
        success: true,
        settings,
        hasPersistedRow: true,
      },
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
        error: "We couldn't save your settings right now. Please try again.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
