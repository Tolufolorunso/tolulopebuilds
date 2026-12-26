import { NextResponse } from "next/server";
import { generateSolutionBlueprint } from "@/lib/ai/solution-finder";
import {
  PayloadTooLargeError,
  readUtf8BodyWithLimit,
} from "@/lib/security/body";
import {
  getAiFinderRateLimiter,
  getClientIpKey,
} from "@/lib/security/rate-limit";
import {
  aiFinderInputSchema,
  extractAiFinderFieldErrors,
  MAX_AI_FINDER_BODY_BYTES,
} from "@/lib/validation/ai-solution-finder";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

const UNAVAILABLE_MESSAGE =
  "The AI Solution Finder is temporarily unavailable right now. You can still share your project details directly on our contact page.";

export async function POST(request: Request) {
  let rawText: string;
  try {
    rawText = await readUtf8BodyWithLimit(request, MAX_AI_FINDER_BODY_BYTES);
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

  const ipKey = getClientIpKey(request.headers);
  const rateLimit = getAiFinderRateLimiter().check(ipKey);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error:
          "You have reached the quick blueprint limit for now. Please wait a few minutes or share your project directly on our contact page.",
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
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
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const honeypot = (body as Record<string, unknown>).website;
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return NextResponse.json(
      { success: false, error: "Unable to process this request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = aiFinderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Please check the highlighted fields and try again.",
        fieldErrors: extractAiFinderFieldErrors(parsed.error.issues),
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const outcome = await generateSolutionBlueprint({
    sector: parsed.data.sector,
    bottleneck: parsed.data.bottleneck,
    currentSetup: parsed.data.currentSetup,
  });

  if (!outcome.ok) {
    if (outcome.reason === "timeout") {
      return NextResponse.json(
        {
          success: false,
          code: "timeout",
          error:
            "Generating your blueprint took too long. Please try again or reach out directly on our contact page.",
        },
        { status: 504, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: false,
        code: outcome.reason,
        error: UNAVAILABLE_MESSAGE,
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    { success: true, result: outcome.result },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
