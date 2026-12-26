import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

if (typeof window !== "undefined") {
  throw new Error("lib/auth/supabase must only be imported in server-side code.");
}

export const AUTH_UNAVAILABLE_MESSAGE =
  "Authentication service is temporarily unavailable. Please try again shortly.";

export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export class AuthServiceUnavailableError extends Error {
  constructor(message = AUTH_UNAVAILABLE_MESSAGE) {
    super(message);
    this.name = "AuthServiceUnavailableError";
  }
}

export function getSupabasePublicConfig(): { url: string; publishableKey: string } {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "") ||
    process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !publishableKey) {
    console.error("[auth] Supabase URL or publishable key is not configured");
    throw new AuthServiceUnavailableError();
  }

  return { url, publishableKey };
}

function getSupabaseSecretKey(): string {
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secretKey) {
    console.error("[auth] Supabase secret key is not configured");
    throw new AuthServiceUnavailableError(
      "Media storage service is temporarily unavailable. Please try again shortly."
    );
  }
  return secretKey;
}

export function hardenAuthCookieOptions(options?: CookieOptions): CookieOptions {
  const isDeletion = options?.maxAge === 0;
  return {
    ...options,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: isDeletion ? 0 : ADMIN_SESSION_MAX_AGE_SECONDS,
  };
}

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, publishableKey } = getSupabasePublicConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, hardenAuthCookieOptions(options));
          }
        } catch {
          // Server Components cannot mutate response cookies directly; Route Handlers persist changes.
        }
      },
    },
  });
}

export interface RouteCookieEntry {
  name: string;
  value: string;
  options: CookieOptions;
}

export async function createSupabaseRouteClient(): Promise<{
  supabase: SupabaseClient;
  applyCookies: <T extends NextResponse>(response: T) => T;
  clearAuthCookies: <T extends NextResponse>(response: T) => T;
}> {
  const { url, publishableKey } = getSupabasePublicConfig();
  const cookieStore = await cookies();
  const pendingCookies: RouteCookieEntry[] = [];

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          pendingCookies.push({
            name,
            value,
            options: hardenAuthCookieOptions(options),
          });
        }
      },
    },
  });

  function applyCookies<T extends NextResponse>(response: T): T {
    for (const entry of pendingCookies) {
      response.cookies.set(entry.name, entry.value, entry.options);
    }
    return response;
  }

  function clearAuthCookies<T extends NextResponse>(response: T): T {
    const names = new Set<string>();
    for (const cookie of cookieStore.getAll()) {
      if (cookie.name.startsWith("sb-")) {
        names.add(cookie.name);
      }
    }
    for (const entry of pendingCookies) {
      if (entry.name.startsWith("sb-")) {
        names.add(entry.name);
      }
    }
    for (const name of names) {
      response.cookies.set(name, "", hardenAuthCookieOptions({ maxAge: 0 }));
    }
    return response;
  }

  return { supabase, applyCookies, clearAuthCookies };
}

export async function hasSupabaseAuthCookie(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.getAll().some((cookie) => cookie.name.startsWith("sb-"));
}

/**
 * Server-only Supabase admin client backed by SUPABASE_SECRET_KEY.
 * Strictly for validated server-side Storage uploads and privileged owner tasks.
 */
export function createSupabaseAdminClient(): SupabaseClient {
  const { url } = getSupabasePublicConfig();
  const secretKey = getSupabaseSecretKey();

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function isAuthServiceUnavailableError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as { status?: unknown; name?: unknown; message?: unknown };
  if (typeof record.status === "number" && record.status >= 500) {
    return true;
  }
  const name = typeof record.name === "string" ? record.name : "";
  if (name === "AuthRetryableFetchError" || name === "AbortError") {
    return true;
  }
  return false;
}
