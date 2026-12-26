import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/auth/supabase";
import { resolveTrustedOrigin } from "@/lib/security/origin";

const ALLOWED_NEXT_PATHS = new Set(["/admin/reset-password", "/admin"]);

function sanitizeNextPath(raw: string | null): string {
  if (!raw) return "/admin/reset-password";
  const trimmed = raw.trim();
  return ALLOWED_NEXT_PATHS.has(trimmed) ? trimmed : "/admin/reset-password";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim();
  const tokenHash = searchParams.get("token_hash")?.trim();
  const type = searchParams.get("type")?.trim();
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  const trustedOrigin =
    resolveTrustedOrigin(request) ?? new URL(request.url).origin;

  const failureRedirect = NextResponse.redirect(
    `${trustedOrigin}/admin/reset-password?error=invalid_link`,
    { status: 303, headers: { "Cache-Control": "no-store" } }
  );

  try {
    const routeAuth = await createSupabaseRouteClient();

    if (code) {
      const { error } = await routeAuth.supabase.auth.exchangeCodeForSession(code);
      if (error) return failureRedirect;
      const response = NextResponse.redirect(`${trustedOrigin}${nextPath}`, {
        status: 303,
        headers: { "Cache-Control": "no-store" },
      });
      return routeAuth.applyCookies(response);
    }

    if (tokenHash && type === "recovery") {
      const { error } = await routeAuth.supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "recovery",
      });
      if (error) return failureRedirect;
      const response = NextResponse.redirect(`${trustedOrigin}${nextPath}`, {
        status: 303,
        headers: { "Cache-Control": "no-store" },
      });
      return routeAuth.applyCookies(response);
    }
  } catch {
    return failureRedirect;
  }

  return failureRedirect;
}
