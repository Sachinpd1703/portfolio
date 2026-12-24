// src/app/api/admin/resumes/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const resumes = await prisma.resumeVersion.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ resumes });
  } catch (err) {
    console.error("GET /api/admin/resumes error:", err);
    return NextResponse.json(
      { error: "Failed to load resume versions." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      versionLabel?: string;
      fileUrl?: string;
      storageKey?: string;
      fileSizeBytes?: number;
      isActive?: boolean;
    };

    const title = String(body.title ?? "Resume").trim();
    const versionLabel = String(body.versionLabel ?? "v1.0").trim();
    const fileUrl = String(body.fileUrl ?? "").trim();
    const storageKey = String(body.storageKey ?? "").trim();
    const fileSizeBytes = Number(body.fileSizeBytes ?? 0);
    const isActive = Boolean(body.isActive ?? true);

    if (!fileUrl || !storageKey) {
      return NextResponse.json(
        { error: "fileUrl and storageKey are required." },
        { status: 400 },
      );
    }

    const resume = await prisma.$transaction(async (tx) => {
      if (isActive) {
        await tx.resumeVersion.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
      }
      return tx.resumeVersion.create({
        data: {
          title,
          versionLabel,
          fileUrl,
          storageKey,
          fileSizeBytes,
          isActive,
        },
      });
    });

    return NextResponse.json({ resume }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/resumes error:", err);
    return NextResponse.json(
      { error: "Failed to create resume version." },
      { status: 500 },
    );
  }
}
