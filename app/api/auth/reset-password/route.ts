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
import { assertSameOrigin } from "@/lib/security/origin";
import {
  getClientIpKey,
  getPasswordResetRateLimiter,
} from "@/lib/security/rate-limit";
import {
  MAX_AUTH_BODY_BYTES,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { extractFieldErrors } from "@/lib/validation/contact";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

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
        error: "Too many reset attempts. Please wait a few minutes and try again.",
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

  const parsed = resetPasswordSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check your reset details and try again.",
        fieldErrors: extractFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const routeAuth = await createSupabaseRouteClient();

    if (parsed.data.tokenHash) {
      const { error: otpError } = await routeAuth.supabase.auth.verifyOtp({
        token_hash: parsed.data.tokenHash,
        type: "recovery",
      });
      if (otpError) {
        return NextResponse.json(
          {
            success: false,
            error: "This password reset link is invalid or has expired.",
          },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    } else {
      const { data: userData, error: userError } =
        await routeAuth.supabase.auth.getUser();
      if (userError || !userData.user) {
        return NextResponse.json(
          {
            success: false,
            error: "This password reset link is invalid or has expired.",
          },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    const { error: updateError } = await routeAuth.supabase.auth.updateUser({
      password: parsed.data.newPassword,
    });

    if (updateError) {
      if (isAuthServiceUnavailableError(updateError)) {
        return NextResponse.json(
          { success: false, error: AUTH_UNAVAILABLE_MESSAGE },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        {
          success: false,
          error: "Could not update your password. Please request a new reset link.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Require fresh allowlist-checked sign-in after resetting password.
    await routeAuth.supabase.auth.signOut().catch(() => undefined);

    const response = NextResponse.json(
      {
        success: true,
        message: "Your password has been updated. You can now sign in.",
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
    return routeAuth.clearAuthCookies(response);
  } catch (error) {
    const message =
      error instanceof AuthServiceUnavailableError
        ? error.message
        : AUTH_UNAVAILABLE_MESSAGE;
    return NextResponse.json(
      { success: false, error: message },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
