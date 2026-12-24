// src/app/api/admin/media/route.ts
import { NextResponse } from "next/server";
import { MediaType } from "@prisma/client";
import { prisma } from "@/lib/db";

function resolveMediaType(mimeType: string): MediaType {
  if (mimeType.startsWith("video/")) return MediaType.VIDEO;
  if (mimeType.startsWith("image/")) return MediaType.IMAGE;
  return MediaType.OTHER;
}

export async function GET() {
  try {
    const media = await prisma.mediaAsset.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ media });
  } catch (err) {
    console.error("GET /api/admin/media error:", err);
    return NextResponse.json(
      { error: "Failed to load media assets." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      slot?: string | null;
      title?: string;
      url?: string;
      storageKey?: string;
      mimeType?: string;
      fileSizeBytes?: number;
    };

    const slot = body.slot ? String(body.slot).trim() : null;
    const title = String(body.title ?? "Untitled Media").trim();
    const url = String(body.url ?? "").trim();
    const storageKey = String(body.storageKey ?? "").trim();
    const mimeType = String(body.mimeType ?? "").toLowerCase();
    const fileSizeBytes = Number(body.fileSizeBytes ?? 0);

    if (!url || !storageKey) {
      return NextResponse.json(
        { error: "url and storageKey are required." },
        { status: 400 },
      );
    }

    const type = resolveMediaType(mimeType);

    const asset = await prisma.$transaction(async (tx) => {
      // If assigning to a unique slot, clear that slot from any previous asset
      if (slot) {
        await tx.mediaAsset.updateMany({
          where: { slot },
          data: { slot: null },
        });
      }

      return tx.mediaAsset.create({
        data: {
          slot,
          type,
          title,
          url,
          storageKey,
          mimeType,
          fileSizeBytes,
          isActive: true,
        },
      });
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/media error:", err);
    return NextResponse.json(
      { error: "Failed to save media asset." },
      { status: 500 },
    );
  }
}
