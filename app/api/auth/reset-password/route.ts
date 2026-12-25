import { NextResponse } from "next/server";
import {
  AuthServiceUnavailableError,
  cloudhikeResetPassword,
} from "@/lib/auth/cloudhike";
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
    const result = await cloudhikeResetPassword(
      parsed.data.token,
      parsed.data.newPassword
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          error: "This password reset link is invalid or has expired.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
  } catch (error) {
    const message =
      error instanceof AuthServiceUnavailableError
        ? error.message
        : "Authentication service is temporarily unavailable.";
    return NextResponse.json(
      { success: false, error: message },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Your password has been updated. You can now sign in.",
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
