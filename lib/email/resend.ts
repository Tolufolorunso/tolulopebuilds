/**
 * Server-only optional Resend HTTP email delivery helper.
 * Reads RESEND_API_KEY and RESEND_FROM_EMAIL strictly from environment variables.
 * Never throws and never claims delivery on missing config or non-2xx responses.
 */

import { sanitizeEmail } from "@/lib/config/site";

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const RESEND_TIMEOUT_MS = 8000;
const NAMED_EMAIL_RE = /^[^<>]{1,100}<([^<>\s]+@[^<>\s]+\.[^<>\s]+)>$/;

export type EmailFailureReason =
  | "not_configured"
  | "server_only"
  | "invalid_recipient"
  | "invalid_sender"
  | "delivery_failed"
  | "request_error";

export type EmailDeliveryResult =
  | { sent: true; messageId?: string }
  | { sent: false; reason: EmailFailureReason };

export interface SendResendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string | null;
}

export interface SendOutreachEmailInput {
  to: string;
  subject: string;
  body: string;
  replyTo?: string | null;
}

function normalizeSender(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed || /[\r\n]/.test(trimmed)) return null;
  if (sanitizeEmail(trimmed)) {
    return trimmed;
  }
  const namedMatch = NAMED_EMAIL_RE.exec(trimmed);
  if (namedMatch && sanitizeEmail(namedMatch[1])) {
    return trimmed;
  }
  return null;
}

export function isResendConfigured(): boolean {
  if (typeof window !== "undefined") return false;
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = normalizeSender(process.env.RESEND_FROM_EMAIL);
  return Boolean(apiKey && fromEmail);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function plainTextToSafeHtml(body: string): string {
  const paragraphs = body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  if (paragraphs.length === 0) {
    return "";
  }

  return paragraphs
    .map((block) => {
      const escaped = escapeHtml(block).replace(/\n/g, "<br />");
      return `<p style="margin:0 0 14px;line-height:1.6;color:#17152B;">${escaped}</p>`;
    })
    .join("");
}

export async function sendResendEmail(
  input: SendResendEmailInput
): Promise<EmailDeliveryResult> {
  if (typeof window !== "undefined") {
    return { sent: false, reason: "server_only" };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const rawFrom = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !rawFrom?.trim()) {
    return { sent: false, reason: "not_configured" };
  }

  const from = normalizeSender(rawFrom);
  if (!from) {
    console.error("[email/resend] skipped delivery: invalid RESEND_FROM_EMAIL");
    return { sent: false, reason: "invalid_sender" };
  }

  const to = sanitizeEmail(input.to);
  if (!to) {
    return { sent: false, reason: "invalid_recipient" };
  }

  const replyTo = input.replyTo ? sanitizeEmail(input.replyTo) : null;
  const payload: Record<string, unknown> = {
    from,
    to: [to],
    subject: sanitizeHeaderText(input.subject),
    text: input.text,
    html: input.html,
  };
  if (replyTo) {
    payload.reply_to = replyTo;
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`[email/resend] delivery failed (status: ${response.status})`);
      return { sent: false, reason: "delivery_failed" };
    }

    let messageId: string | undefined;
    try {
      const json = (await response.json()) as { id?: unknown };
      if (typeof json.id === "string" && json.id.length > 0) {
        messageId = json.id;
      }
    } catch {
      // Non-JSON 2xx responses still count as accepted.
    }

    return messageId ? { sent: true, messageId } : { sent: true };
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.error(`[email/resend] request error (${name})`);
    return { sent: false, reason: "request_error" };
  }
}

export async function sendOutreachEmail(
  input: SendOutreachEmailInput
): Promise<EmailDeliveryResult> {
  const cleanBody = input.body.replace(/\r\n/g, "\n").trim();
  const safeHtml = `<!doctype html><html><body style="font-family:Inter,Arial,sans-serif;color:#17152B;">${plainTextToSafeHtml(cleanBody)}</body></html>`;

  return sendResendEmail({
    to: input.to,
    subject: input.subject,
    text: cleanBody,
    html: safeHtml,
    replyTo: input.replyTo ?? null,
  });
}
