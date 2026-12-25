import { getSiteBaseUrl } from "@/lib/seo/metadata";

function normalizeOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

function getAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();
  const siteOrigin = normalizeOrigin(getSiteBaseUrl());

  if (siteOrigin) {
    allowed.add(siteOrigin);
    if (process.env.NODE_ENV === "production") {
      return allowed;
    }
  }

  const reqOrigin = normalizeOrigin(request.url);
  if (reqOrigin) allowed.add(reqOrigin);

  const host = request.headers.get("host")?.trim();
  const proto = reqOrigin?.startsWith("https://") ? "https" : "http";
  if (host) {
    const hostOrigin = normalizeOrigin(`${proto}://${host}`);
    if (hostOrigin) allowed.add(hostOrigin);
  }

  return allowed;
}

/**
 * Verifies same-origin for cookie-authenticated state-changing HTTP requests.
 * Checks Origin first and falls back to Referer origin when Origin is absent.
 * Never trusts spoofable X-Forwarded-Host when NEXT_PUBLIC_SITE_URL is configured.
 */
export function assertSameOrigin(request: Request): boolean {
  const allowed = getAllowedOrigins(request);
  if (allowed.size === 0) return false;

  const originHeader = request.headers.get("origin");
  if (originHeader) {
    const normalized = normalizeOrigin(originHeader);
    return normalized !== null && allowed.has(normalized);
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    const normalized = normalizeOrigin(refererHeader);
    return normalized !== null && allowed.has(normalized);
  }

  return false;
}

/**
 * Resolves a trusted server-side origin for password reset redirects so
 * client input or unvalidated proxy headers can never cause an open redirect.
 * Fails closed (returns null) in production when NEXT_PUBLIC_SITE_URL is unset.
 */
export function resolveTrustedOrigin(request: Request): string | null {
  const configured = getSiteBaseUrl();
  if (configured) return configured;

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return normalizeOrigin(request.url);
}
