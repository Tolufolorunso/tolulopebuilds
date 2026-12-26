import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  getAdminProspectById,
  saveProspectWebsiteSignals,
} from "@/lib/db/queries/admin-prospects";
import { assertSameOrigin } from "@/lib/security/origin";
import { analyzePublicWebsite } from "@/lib/security/safe-fetch";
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

    const signals = await analyzePublicWebsite(existing.websiteUrl);
    const prospect = await saveProspectWebsiteSignals(
      auth.admin.adminId,
      id,
      signals
    );

    return NextResponse.json(
      { success: true, prospect, signals },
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
      { success: false, error: "We couldn't diagnose this website right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
