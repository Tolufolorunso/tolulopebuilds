import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE_NAME = "tolulopebuilds_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function getAdminSessionCookieOptions(
  maxAge = ADMIN_SESSION_MAX_AGE_SECONDS
) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function readAdminSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value?.trim();
  return value && value.length > 0 ? value : null;
}
