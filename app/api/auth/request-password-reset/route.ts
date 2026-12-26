import { NextResponse } from "next/server";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  AuthServiceUnavailableError,
  createSupabaseRouteClient,
  isAuthServiceUnavailableError,
} from "@/lib/auth/supabase";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin, resolveTrustedOrigin } from "@/lib/security/origin";
import {
  getClientIpKey,
  getPasswordResetRateLimiter,
} from "@/lib/security/rate-limit";
import {
  MAX_AUTH_BODY_BYTES,
  requestPasswordResetSchema,
} from "@/lib/validation/auth";
import { extractFieldErrors } from "@/lib/validation/contact";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const GENERIC_RESET_MESSAGE =
  "If an account exists for that email address, password reset instructions have been sent.";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  let rawBody: string;
  try {
    rawBody = await readUtf8BodyWithLimit(request, MAX_AUTH_BODY_BYTES);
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

  const ipKey = getClientIpKey(request.headers);
  const rateLimit = getPasswordResetRateLimiter().check(ipKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many reset requests. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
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

  const parsed = requestPasswordResetSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please enter a valid email address.",
        fieldErrors: extractFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const trustedOrigin = resolveTrustedOrigin(request);
  if (!trustedOrigin) {
    console.error("[auth] password reset skipped: NEXT_PUBLIC_SITE_URL not configured in production");
    return NextResponse.json(
      {
        success: false,
        error: "Password reset is temporarily unavailable. Please try again later.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const redirectTo = `${trustedOrigin}/api/auth/callback?next=/admin/reset-password`;

  try {
    const { supabase } = await createSupabaseRouteClient();
    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      { redirectTo }
    );
    if (error && isAuthServiceUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: AUTH_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
  } catch (error) {
    if (error instanceof AuthServiceUnavailableError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    // Always return generic message to avoid email enumeration.
  }

  return NextResponse.json(
    { success: true, message: GENERIC_RESET_MESSAGE },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
