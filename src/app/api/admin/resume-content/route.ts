// src/app/api/admin/resume-content/route.ts
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  DEFAULT_RESUME_CONTENT,
  type ResumeContentData,
} from "@/lib/portfolioDefaults";

export async function GET() {
  try {
    const row = await prisma.resumeContent.findUnique({
      where: { id: "default" },
    });
    if (!row) {
      return NextResponse.json({ content: DEFAULT_RESUME_CONTENT });
    }
    return NextResponse.json({
      content: {
        summary: row.summary,
        highlightSkills: row.highlightSkills,
        fullSkills: row.fullSkills,
        experience: row.experience,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/resume-content error:", err);
    return NextResponse.json(
      { error: "Failed to load resume content." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Partial<ResumeContentData>;

    const summary = String(
      body.summary ?? DEFAULT_RESUME_CONTENT.summary,
    ).trim();
    const highlightSkills = (
      Array.isArray(body.highlightSkills)
        ? body.highlightSkills
        : DEFAULT_RESUME_CONTENT.highlightSkills
    ) as unknown as Prisma.InputJsonValue;
    const fullSkills = (
      Array.isArray(body.fullSkills)
        ? body.fullSkills
        : DEFAULT_RESUME_CONTENT.fullSkills
    ) as unknown as Prisma.InputJsonValue;
    const experience = (
      Array.isArray(body.experience)
        ? body.experience
        : DEFAULT_RESUME_CONTENT.experience
    ) as unknown as Prisma.InputJsonValue;

    const updated = await prisma.resumeContent.upsert({
      where: { id: "default" },
      update: { summary, highlightSkills, fullSkills, experience },
      create: {
        id: "default",
        summary,
        highlightSkills,
        fullSkills,
        experience,
      },
    });

    return NextResponse.json({ content: updated });
  } catch (err) {
    console.error("PUT /api/admin/resume-content error:", err);
    return NextResponse.json(
      { error: "Failed to save resume content." },
      { status: 500 },
    );
  }
}
