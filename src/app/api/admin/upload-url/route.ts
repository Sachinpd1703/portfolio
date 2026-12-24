// src/app/api/admin/upload-url/route.ts
import { NextResponse } from "next/server";
import { createSignedMediaUploadUrl } from "@/lib/supabaseStorage";

const ALLOWED_PREFIXES = ["image/", "video/", "application/pdf"];

function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fileName?: string;
      mimeType?: string;
      folder?: string;
    };

    const fileName = sanitizeFileName(String(body.fileName ?? "file"));
    const mimeType = String(body.mimeType ?? "").toLowerCase();
    const folder = sanitizeFileName(String(body.folder ?? "media")) || "media";

    if (!ALLOWED_PREFIXES.some((prefix) => mimeType.startsWith(prefix))) {
      return NextResponse.json(
        { error: "Only PDF, image, and video files are allowed." },
        { status: 400 },
      );
    }

    const storagePath = `${folder}/${Date.now()}-${fileName}`;
    const signed = await createSignedMediaUploadUrl(storagePath);

    return NextResponse.json(signed);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to prepare upload URL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
