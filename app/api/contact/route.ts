import { NextResponse } from "next/server";
import { CONTACT_SUCCESS_MESSAGE } from "@/lib/config/contact";
import { getDb } from "@/lib/db";
import {
  DATABASE_UNAVAILABLE_MESSAGE,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import { enquiries } from "@/lib/db/schema";
import { notifyOwnerOfEnquiry } from "@/lib/email/notify";
import {
  getClientIpKey,
  getContactRateLimiter,
} from "@/lib/security/rate-limit";
import {
  contactEnquirySchema,
  extractFieldErrors,
  MAX_CONTACT_BODY_BYTES,
} from "@/lib/validation/contact";

const JSON_HEADERS = { "Cache-Control": "no-store" };

class PayloadTooLargeError extends Error {
  constructor() {
    super("Request is too large.");
    this.name = "PayloadTooLargeError";
  }
}

async function readUtf8BodyWithLimit(
  request: Request,
  maxBytes: number
): Promise<string> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      throw new PayloadTooLargeError();
    }
  }

  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    totalBytes += value.byteLength;
    if (totalBytes > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new PayloadTooLargeError();
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

export async function POST(request: Request) {
  let rawText: string;
  try {
    rawText = await readUtf8BodyWithLimit(request, MAX_CONTACT_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { success: false, error: "Request is too large." },
        { status: 413, headers: JSON_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const ipKey = getClientIpKey(request.headers);
  const rateLimit = getContactRateLimiter().check(ipKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Too many enquiries submitted recently. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          ...JSON_HEADERS,
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, error: "Invalid enquiry submission." },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const rawHoneypot = (body as Record<string, unknown>).website;
  if (typeof rawHoneypot === "string" && rawHoneypot.trim().length > 0) {
    return NextResponse.json(
      { success: true, message: CONTACT_SUCCESS_MESSAGE },
      { status: 200, headers: JSON_HEADERS }
    );
  }

  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors: extractFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: JSON_HEADERS }
    );
  }

  const data = parsed.data;

  let insertedId: string;
  try {
    const db = getDb();
    const [inserted] = await db
      .insert(enquiries)
      .values({
        fullName: data.fullName,
        email: data.email,
        company: data.company,
        country: data.country,
        service: data.service,
        budgetRange: null,
        projectDescription: data.projectDescription,
        timeline: data.timeline,
        referralSource: data.referralSource,
        status: "new",
      })
      .returning({ id: enquiries.id });

    if (!inserted) {
      throw new Error("Enquiry insert returned no row.");
    }
    insertedId = inserted.id;
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      const code = extractDatabaseErrorCode(error) ?? "UNAVAILABLE";
      console.error(`[api/contact] database unavailable (code: ${code})`);
      return NextResponse.json(
        { success: false, error: DATABASE_UNAVAILABLE_MESSAGE },
        { status: 503, headers: JSON_HEADERS }
      );
    }

    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    console.error(`[api/contact] failed to persist enquiry (code: ${code})`);
    return NextResponse.json(
      {
        success: false,
        error: "We couldn't submit your enquiry right now. Please try again.",
      },
      { status: 500, headers: JSON_HEADERS }
    );
  }

  await notifyOwnerOfEnquiry({
    enquiryId: insertedId,
    service: data.service,
    country: data.country,
  });

  return NextResponse.json(
    {
      success: true,
      message: CONTACT_SUCCESS_MESSAGE,
    },
    { status: 201, headers: JSON_HEADERS }
  );
}
