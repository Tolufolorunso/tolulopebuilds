/**
 * Optional post-persistence owner notification hook.
 * Never throws and never rolls back a saved enquiry when unconfigured or failing.
 */

export interface EnquiryNotificationPayload {
  enquiryId: string;
  service: string;
  country: string;
}

export interface NotificationResult {
  sent: boolean;
  reason?: string;
}

export async function notifyOwnerOfEnquiry(
  payload: EnquiryNotificationPayload
): Promise<NotificationResult> {
  if (typeof window !== "undefined") {
    return { sent: false, reason: "server_only" };
  }

  const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== "https:") {
      console.error("[notify] skipped notification: webhook URL must use HTTPS");
      return { sent: false, reason: "invalid_protocol" };
    }

    const response = await fetch(parsed.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "enquiry.created",
        enquiryId: payload.enquiryId,
        service: payload.service,
        country: payload.country,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        `[notify] owner notification failed (status: ${response.status})`
      );
      return { sent: false, reason: "delivery_failed" };
    }

    return { sent: true };
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[notify] owner notification error (${name})`);
    return { sent: false, reason: "request_error" };
  }
}
