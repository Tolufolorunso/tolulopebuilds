import { cache } from "react";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import { adminUsers } from "@/lib/db/schema";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  AuthServiceUnavailableError,
  createSupabaseServerClient,
  hasSupabaseAuthCookie,
  isAuthServiceUnavailableError,
} from "./supabase";

export interface AdminSession {
  adminId: string;
  authUserId: string;
  email: string;
  displayName: string | null;
  role: string;
}

export type AdminSessionCheckResult =
  | { status: "authenticated"; admin: AdminSession }
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "unavailable"; message: string };

export async function findActiveAdminByAuthUserId(
  authUserId: string
): Promise<AdminSession | null> {
  try {
    const db = getDb();
    const rows = await db
      .select({
        adminId: adminUsers.id,
        authUserId: adminUsers.authUserId,
        email: adminUsers.email,
        displayName: adminUsers.displayName,
        role: adminUsers.role,
      })
      .from(adminUsers)
      .where(
        and(
          eq(adminUsers.authUserId, authUserId),
          eq(adminUsers.isActive, true)
        )
      )
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      throw new DatabaseUnavailableError();
    }
    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    console.error(`[auth] admin allowlist lookup failed (code: ${code})`);
    throw new DatabaseUnavailableError();
  }
}

export const getAdminSessionResult = cache(
  async function getAdminSessionResult(): Promise<AdminSessionCheckResult> {
    if (!(await hasSupabaseAuthCookie())) {
      return { status: "unauthenticated" };
    }

    let userId: string;
    try {
      const supabase = await createSupabaseServerClient();
      // Authoritative Auth server verification; never trust getSession().user or user_metadata.
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        if (isAuthServiceUnavailableError(error)) {
          return { status: "unavailable", message: AUTH_UNAVAILABLE_MESSAGE };
        }
        return { status: "unauthenticated" };
      }
      if (!data.user?.id) {
        return { status: "unauthenticated" };
      }
      userId = data.user.id;
    } catch (error) {
      if (error instanceof AuthServiceUnavailableError) {
        return { status: "unavailable", message: error.message };
      }
      return { status: "unavailable", message: AUTH_UNAVAILABLE_MESSAGE };
    }

    try {
      const admin = await findActiveAdminByAuthUserId(userId);
      if (!admin) {
        return { status: "forbidden" };
      }
      return { status: "authenticated", admin };
    } catch {
      return { status: "unavailable", message: DATABASE_UNAVAILABLE_MESSAGE };
    }
  }
);

export async function requireAdminPageSession(): Promise<AdminSession> {
  const result = await getAdminSessionResult();
  if (result.status === "unavailable") {
    throw new AuthServiceUnavailableError(result.message);
  }
  if (result.status !== "authenticated") {
    redirect("/admin/login");
  }
  return result.admin;
}

export async function requireAdminApiSession(): Promise<
  | { ok: true; admin: AdminSession }
  | { ok: false; response: NextResponse }
> {
  const result = await getAdminSessionResult();
  const headers = { "Cache-Control": "no-store" };

  if (result.status === "authenticated") {
    return { ok: true, admin: result.admin };
  }

  if (result.status === "unavailable") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: result.message },
        { status: 503, headers }
      ),
    };
  }

  if (result.status === "forbidden") {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "You are not authorised to access this resource." },
        { status: 403, headers }
      ),
    };
  }

  return {
    ok: false,
    response: NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401, headers }
    ),
  };
}
