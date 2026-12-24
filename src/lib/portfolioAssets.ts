// src/lib/portfolioAssets.ts
import { prisma } from "@/lib/db";
import {
  DEFAULT_RESUME_CONTENT,
  DEFAULT_RESUME_PDF_URL,
  type ExperienceItem,
  type ResumeContentData,
  type SkillCategory,
} from "@/lib/portfolioDefaults";

export interface PublicPortfolioAssets {
  resumeUrl: string;
  resumeContent: ResumeContentData;
  mediaBySlot: Record<string, { url: string; mimeType: string; title: string }>;
}

export async function getPublicPortfolioAssets(): Promise<PublicPortfolioAssets> {
  try {
    const [activeResume, resumeContentRow, activeMedia] = await Promise.all([
      prisma.resumeVersion.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        select: { fileUrl: true },
      }),
      prisma.resumeContent.findUnique({
        where: { id: "default" },
      }),
      prisma.mediaAsset.findMany({
        where: { isActive: true, slot: { not: null } },
        select: { slot: true, url: true, mimeType: true, title: true },
      }),
    ]);

    const mediaBySlot: PublicPortfolioAssets["mediaBySlot"] = {};
    for (const item of activeMedia) {
      if (item.slot) {
        mediaBySlot[item.slot] = {
          url: item.url,
          mimeType: item.mimeType,
          title: item.title,
        };
      }
    }

    const resumeContent: ResumeContentData = resumeContentRow
      ? {
          summary: resumeContentRow.summary || DEFAULT_RESUME_CONTENT.summary,
          highlightSkills: Array.isArray(resumeContentRow.highlightSkills)
            ? (resumeContentRow.highlightSkills as string[])
            : DEFAULT_RESUME_CONTENT.highlightSkills,
          fullSkills: Array.isArray(resumeContentRow.fullSkills)
            ? (resumeContentRow.fullSkills as unknown as SkillCategory[])
            : DEFAULT_RESUME_CONTENT.fullSkills,
          experience: Array.isArray(resumeContentRow.experience)
            ? (resumeContentRow.experience as unknown as ExperienceItem[])
            : DEFAULT_RESUME_CONTENT.experience,
        }
      : DEFAULT_RESUME_CONTENT;

    return {
      resumeUrl: activeResume?.fileUrl || DEFAULT_RESUME_PDF_URL,
      resumeContent,
      mediaBySlot,
    };
  } catch (err) {
    console.error("Failed to load portfolio assets from DB:", err);
    return {
      resumeUrl: DEFAULT_RESUME_PDF_URL,
      resumeContent: DEFAULT_RESUME_CONTENT,
      mediaBySlot: {},
    };
  }
}
