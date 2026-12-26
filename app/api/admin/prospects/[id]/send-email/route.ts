import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  DatabaseUnavailableError,
} from "@/lib/db/errors";
import { getOwnerNotificationEmail } from "@/lib/db/queries/admin-settings";
import {
  getAdminProspectById,
  markProspectEmailSent,
} from "@/lib/db/queries/admin-prospects";
import { isResendConfigured, sendOutreachEmail } from "@/lib/email/resend";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import { assertSameOrigin } from "@/lib/security/origin";
import {
  extractProspectFieldErrors,
  MAX_ADMIN_PROSPECT_BODY_BYTES,
  PROSPECT_ID_SCHEMA,
  sendProspectEmailSchema,
} from "@/lib/validation/admin-prospects";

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

  let bodyObj: unknown = {};
  try {
    const rawBody = await readUtf8BodyWithLimit(
      request,
      MAX_ADMIN_PROSPECT_BODY_BYTES
    );
    if (rawBody.trim().length > 0) {
      bodyObj = JSON.parse(rawBody);
    }
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { success: false, error: "Request is too large." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = sendProspectEmailSchema.safeParse(bodyObj);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the email recipient, subject, and body.",
        fieldErrors: extractProspectFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!isResendConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Resend email delivery is not configured yet. Add RESEND_API_KEY and RESEND_FROM_EMAIL, or use Copy / Open in Email.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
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

    const to = parsed.data.to ?? existing.email;
    const subject = parsed.data.subject ?? existing.emailSubjectDraft;
    const body = parsed.data.body ?? existing.emailBodyDraft;

    if (!to) {
      return NextResponse.json(
        { success: false, error: "Add a recipient email address first." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!subject || !body) {
      return NextResponse.json(
        { success: false, error: "Add both an email subject and body before sending." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const replyTo = await getOwnerNotificationEmail();
    const delivery = await sendOutreachEmail({ to, subject, body, replyTo });
    if (!delivery.sent) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Email delivery failed. The prospect was not marked as contacted. Please try again or use mailto:.",
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    const prospect = await markProspectEmailSent(auth.admin.adminId, id, {
      to,
      subject,
      body,
      messageId: delivery.messageId,
    });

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
      { success: false, error: "We couldn't complete this email send right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
