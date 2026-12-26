import { NextResponse } from "next/server";
import { discoverProspects } from "@/lib/ai/prospecting";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getExistingProspectKeys } from "@/lib/db/queries/admin-prospects";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  discoverProspectsSchema,
  extractProspectFieldErrors,
  MAX_ADMIN_PROSPECT_BODY_BYTES,
  normalizeDomain,
} from "@/lib/validation/admin-prospects";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  let rawBody: string;
  try {
    rawBody = await readUtf8BodyWithLimit(request, MAX_ADMIN_PROSPECT_BODY_BYTES);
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

  const parsed = discoverProspectsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check your discovery location and sector.",
        fieldErrors: extractProspectFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const discovery = await discoverProspects(parsed.data);
  if (!discovery.ok) {
    const status = discovery.reason === "timeout" ? 504 : 503;
    const message =
      discovery.reason === "not_configured"
        ? "Gemini discovery is not configured yet. Add GEMINI_API_KEY in server environment variables to search live businesses."
        : discovery.reason === "timeout"
          ? "Discovery timed out. Try a narrower location or category."
          : "Live business discovery is temporarily unavailable. Please try again shortly.";
    return NextResponse.json(
      { success: false, error: message },
      { status, headers: NO_STORE_HEADERS }
    );
  }

  const candidateMapsUrls = discovery.data.candidates
    .map((c) => c.mapsUrl)
    .filter((u): u is string => Boolean(u));
  const candidateDomains = discovery.data.candidates
    .map((c) => normalizeDomain(c.websiteUrl))
    .filter((d): d is string => Boolean(d));

  let existingKeys = { mapsUrls: new Set<string>(), domains: new Set<string>() };
  try {
    existingKeys = await getExistingProspectKeys({
      mapsUrls: candidateMapsUrls,
      domains: candidateDomains,
    });
  } catch {
    // Non-fatal: still return grounded results without duplicate badges.
  }

  const candidates = discovery.data.candidates.map((candidate) => {
    const domain = normalizeDomain(candidate.websiteUrl);
    const alreadySaved = Boolean(
      (candidate.mapsUrl && existingKeys.mapsUrls.has(candidate.mapsUrl)) ||
        (domain && existingKeys.domains.has(domain))
    );
    return { ...candidate, alreadySaved };
  });

  return NextResponse.json(
    {
      success: true,
      candidates,
      mapsAttributions: discovery.data.mapsAttributions,
      searchAttributions: discovery.data.searchAttributions,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
