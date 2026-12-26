/**
 * Optional post-persistence owner notification hook.
 * Never throws and never rolls back a saved enquiry when unconfigured or failing.
 */

import { getOwnerNotificationEmail } from "@/lib/db/queries/admin-settings";
import {
  escapeHtml,
  isResendConfigured,
  sendResendEmail,
} from "@/lib/email/resend";

export interface EnquiryNotificationPayload {
  enquiryId: string;
  fullName: string;
  email: string;
  company?: string | null;
  service: string;
  country: string;
  timeline?: string | null;
  projectDescription: string;
}

export interface NotificationResult {
  sent: boolean;
  channel?: "resend" | "webhook";
  reason?: string;
}

function buildEnquiryEmailContent(payload: EnquiryNotificationPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const companyLine = payload.company?.trim() || "Not provided";
  const timelineLine = payload.timeline?.trim() || "Not provided";
  const subject = `New enquiry: ${payload.service} (${payload.fullName})`;

  const text = [
    "A new project enquiry has been saved in Tolulopebuilds.",
    "",
    `Enquiry ID: ${payload.enquiryId}`,
    `Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Company: ${companyLine}`,
    `Country: ${payload.country}`,
    `Service: ${payload.service}`,
    `Timeline: ${timelineLine}`,
    "",
    "Project description:",
    payload.projectDescription,
    "",
    "Review and respond in your private admin dashboard.",
  ].join("\n");

  const html = [
    `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;color:#17152B;line-height:1.5;">`,
    `<h2 style="margin:0 0 12px;color:#17152B;">New project enquiry</h2>`,
    `<p style="margin:0 0 16px;color:#39364F;">A new enquiry has been saved in Postgres. Review it in your private admin dashboard.</p>`,
    `<table style="border-collapse:collapse;margin:0 0 16px;width:100%;max-width:560px;">`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Enquiry ID</td><td style="padding:6px 0;">${escapeHtml(payload.enquiryId)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Name</td><td style="padding:6px 0;">${escapeHtml(payload.fullName)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Email</td><td style="padding:6px 0;">${escapeHtml(payload.email)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Company</td><td style="padding:6px 0;">${escapeHtml(companyLine)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Country</td><td style="padding:6px 0;">${escapeHtml(payload.country)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Service</td><td style="padding:6px 0;">${escapeHtml(payload.service)}</td></tr>`,
    `<tr><td style="padding:6px 12px 6px 0;font-weight:600;color:#39364F;">Timeline</td><td style="padding:6px 0;">${escapeHtml(timelineLine)}</td></tr>`,
    `</table>`,
    `<h3 style="margin:0 0 8px;color:#17152B;font-size:15px;">Project description</h3>`,
    `<p style="margin:0;white-space:pre-wrap;color:#39364F;">${escapeHtml(payload.projectDescription)}</p>`,
    `</body></html>`,
  ].join("");

  return { subject, text, html };
}

async function notifyViaWebhook(
  webhookUrl: string,
  payload: EnquiryNotificationPayload
): Promise<NotificationResult> {
  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== "https:") {
      console.error("[notify] skipped notification: webhook URL must use HTTPS");
      return { sent: false, channel: "webhook", reason: "invalid_protocol" };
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
      return { sent: false, channel: "webhook", reason: "delivery_failed" };
    }

    return { sent: true, channel: "webhook" };
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[notify] owner notification error (${name})`);
    return { sent: false, channel: "webhook", reason: "request_error" };
  }
}

export async function notifyOwnerOfEnquiry(
  payload: EnquiryNotificationPayload
): Promise<NotificationResult> {
  if (typeof window !== "undefined") {
    return { sent: false, reason: "server_only" };
  }

  let lastResult: NotificationResult = {
    sent: false,
    reason: "not_configured",
  };

  if (isResendConfigured()) {
    const ownerEmail = await getOwnerNotificationEmail();
    if (!ownerEmail) {
      lastResult = { sent: false, channel: "resend", reason: "missing_owner_email" };
    } else {
      const content = buildEnquiryEmailContent(payload);
      const result = await sendResendEmail({
        to: ownerEmail,
        subject: content.subject,
        text: content.text,
        html: content.html,
        replyTo: payload.email,
      });

      if (result.sent) {
        return { sent: true, channel: "resend" };
      }
      lastResult = { sent: false, channel: "resend", reason: result.reason };
    }
  }

  const webhookUrl = process.env.ENQUIRY_NOTIFICATION_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    return notifyViaWebhook(webhookUrl, payload);
  }

  return lastResult;
}
