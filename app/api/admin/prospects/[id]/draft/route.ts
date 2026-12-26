import { NextResponse } from "next/server";
import { draftOutreachMessages } from "@/lib/ai/prospecting";
import { requireAdminApiSession } from "@/lib/auth/session";
import { getCachedPublicSiteConfig } from "@/lib/config/site-settings";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  getAdminProspectById,
  saveProspectDrafts,
} from "@/lib/db/queries/admin-prospects";
import type { WebsiteSignals } from "@/lib/db/schema";
import { assertSameOrigin } from "@/lib/security/origin";
import { PROSPECT_ID_SCHEMA } from "@/lib/validation/admin-prospects";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!PROSPECT_ID_SCHEMA.safeParse(id).success) {
    return NextResponse.json(
      { success: false, error: "Invalid prospect identifier." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const existing = await getAdminProspectById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Prospect not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const siteConfig = await getCachedPublicSiteConfig();
    const signals =
      existing.websiteSignals && "reachable" in existing.websiteSignals
        ? (existing.websiteSignals as WebsiteSignals)
        : null;

    const draftResult = await draftOutreachMessages({
      businessName: existing.businessName,
      category: existing.category,
      locationQuery: existing.locationQuery,
      address: existing.address,
      websiteUrl: existing.websiteUrl,
      hasWebsite: existing.hasWebsite,
      websiteSignals: signals,
      opportunitySummary: existing.opportunitySummary,
      studioName: siteConfig.studioName,
    });

    if (!draftResult.ok) {
      const status = draftResult.reason === "timeout" ? 504 : 503;
      const message =
        draftResult.reason === "not_configured"
          ? "Gemini drafting is not configured yet. Add GEMINI_API_KEY in server environment variables."
          : draftResult.reason === "timeout"
            ? "Draft generation timed out. Please try again."
            : "We couldn't generate outreach drafts right now. Please try again.";
      return NextResponse.json(
        { success: false, error: message },
        { status, headers: NO_STORE_HEADERS }
      );
    }

    const prospect = await saveProspectDrafts(
      auth.admin.adminId,
      id,
      draftResult.data
    );

    return NextResponse.json(
      { success: true, prospect },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return NextResponse.json(
        { success: false, error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "We couldn't save outreach drafts right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
