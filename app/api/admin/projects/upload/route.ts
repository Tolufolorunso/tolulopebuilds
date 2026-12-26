import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminApiSession } from "@/lib/auth/session";
import { createSupabaseAdminClient } from "@/lib/auth/supabase";
import { assertSameOrigin } from "@/lib/security/origin";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const BUCKET_NAME = "project-media";
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_ENVELOPE_BYTES = 6 * 1024 * 1024; // Multipart overhead allowance

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

function matchesImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case "image/webp":
      return (
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif": {
      const box = buffer.subarray(4, 8).toString("ascii");
      const brand = buffer.subarray(8, 12).toString("ascii");
      return (
        box === "ftyp" &&
        (brand === "avif" || brand === "avis" || brand === "mif1" || brand === "msf1")
      );
    }
    default:
      return false;
  }
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin request rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const auth = await requireAdminApiSession();
  if (!auth.ok) {
    return auth.response;
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_ENVELOPE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image must be 5 MB or smaller." },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid upload payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: "Please choose an image file to upload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { success: false, error: "The selected file is empty." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { success: false, error: "Image must be 5 MB or smaller." },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const extension = ALLOWED_MIME_TYPES.get(file.type);
  if (!extension) {
    return NextResponse.json(
      {
        success: false,
        error: "Only JPEG, PNG, WebP, and AVIF images are allowed.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      {
        success: false,
        error: "File content does not match a supported image format.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const objectPath = `projects/${randomUUID()}.${extension}`;

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
        cacheControl: "31536000",
      });

    if (error) {
      console.error("[storage] project image upload failed");
      return NextResponse.json(
        { success: false, error: "Image upload failed. Please try again." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(objectPath);
    return NextResponse.json(
      {
        success: true,
        url: data.publicUrl,
        path: objectPath,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Media storage service is temporarily unavailable.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }
}
