import { NextResponse } from "next/server";
import { findActiveAdminByAuthUserId } from "@/lib/auth/session";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  AuthServiceUnavailableError,
  createSupabaseRouteClient,
  isAuthServiceUnavailableError,
} from "@/lib/auth/supabase";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  getClientIpKey,
  getLoginRateLimiter,
} from "@/lib/security/rate-limit";
import { loginSchema, MAX_AUTH_BODY_BYTES } from "@/lib/validation/auth";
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
  const rateLimit = getLoginRateLimiter().check(ipKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many sign-in attempts. Please wait a few minutes and try again.",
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

  const parsed = loginSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please enter a valid email and password.",
        fieldErrors: extractFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let routeAuth;
  try {
    routeAuth = await createSupabaseRouteClient();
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

  let authUserId: string;
  try {
    const { data, error } = await routeAuth.supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      if (isAuthServiceUnavailableError(error)) {
        return NextResponse.json(
          { success: false, error: AUTH_UNAVAILABLE_MESSAGE },
          { status: 503, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (!data.user?.id) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }
    authUserId = data.user.id;
  } catch {
    return NextResponse.json(
      { success: false, error: AUTH_UNAVAILABLE_MESSAGE },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let activeAdmin;
  try {
    activeAdmin = await findActiveAdminByAuthUserId(authUserId);
  } catch (error) {
    await routeAuth.supabase.auth.signOut().catch(() => undefined);
    const message =
      error instanceof DatabaseUnavailableError
        ? error.message
        : DATABASE_UNAVAILABLE_MESSAGE;
    const response = NextResponse.json(
      { success: false, error: message },
      { status: 503, headers: NO_STORE_HEADERS }
    );
    return routeAuth.clearAuthCookies(response);
  }

  if (!activeAdmin) {
    // Revoke non-admin session immediately and ensure no auth cookies remain.
    await routeAuth.supabase.auth.signOut().catch(() => undefined);
    const response = NextResponse.json(
      { success: false, error: "This account is not authorised for admin access." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
    return routeAuth.clearAuthCookies(response);
  }

  const response = NextResponse.json(
    {
      success: true,
      admin: {
        id: activeAdmin.adminId,
        email: activeAdmin.email,
        displayName: activeAdmin.displayName,
        role: activeAdmin.role,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  return routeAuth.applyCookies(response);
}
