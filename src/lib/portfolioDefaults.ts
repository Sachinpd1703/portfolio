// src/lib/portfolioDefaults.ts
export interface SkillCategory {
  category: string;
  items: string[];
}

export interface ExperienceItem {
  role: string;
  period: string;
  company: string;
  bullets: string[];
}

export interface ResumeContentData {
  summary: string;
  highlightSkills: string[];
  fullSkills: SkillCategory[];
  experience: ExperienceItem[];
}

export const DEFAULT_RESUME_PDF_URL = "/Sachin_Prasad.pdf";

export const DEFAULT_RESUME_CONTENT: ResumeContentData = {
  summary:
    "Computer Science undergraduate with freelance experience building scalable, full-stack web applications. Seeking a Software Engineering Internship to contribute to ambitious production systems.",
  highlightSkills: [
    "Java",
    "Python",
    "Data Structure and Algorithum",
    "Next.js",
    "TypeScript",
    "PostgreSQL",
    "Prisma",
    "Tailwind CSS",
  ],
  fullSkills: [
    {
      category: "Languages",
      items: ["Java", "Python", "JavaScript", "TypeScript", "C"],
    },
    {
      category: "Web Dev",
      items: ["React.js", "Next.js", "Node.js", "REST APIs", "Tailwind CSS"],
    },
    {
      category: "CS Core",
      items: ["DSA", "OOP", "DBMS", "OS", "System Design"],
    },
    {
      category: "Databases",
      items: ["PostgreSQL", "MySQL", "MongoDB", "Prisma"],
    },
    {
      category: "Tools",
      items: ["Git", "GitHub Actions", "CI/CD", "VS Code"],
    },
    { category: "Methods", items: ["Agile", "SDLC"] },
  ],
  experience: [
    {
      role: "Freelance Full-Stack Developer",
      period: "08/2025 – 02/2026",
      company: "Suggapanchhi",
      bullets: [
        "Developed full-stack business management application to digitize inventory and billing.",
        "Engineered secure RESTful APIs integrated with Role-Based Access Control (RBAC) middleware.",
        "Optimized PostgreSQL database schema with Prisma ORM for performance.",
        "Reduced dashboard load time by 40% through parallel API fetching.",
      ],
    },
  ],
};

export const MEDIA_SLOTS = [
  { key: "profile_photo", label: "Admin Profile Photo (Sidebar & Top Bar)", accept: "image/*" },
  { key: "about_mini_avatar", label: "About Floating Menu Mini Avatar", accept: "image/*" },
  { key: "intro_video", label: "Intro Video (About Video)", accept: "video/*" },
  { key: "about_avatar", label: "About Avatar (About Split)", accept: "image/*" },
  { key: "project_1", label: "Project 1 Media (FocusFlow)", accept: "image/*,video/*" },
  { key: "project_2", label: "Project 2 Media (Suggapanchhi)", accept: "image/*,video/*" },
  { key: "project_3", label: "Project 3 Media (MetaGuard)", accept: "image/*,video/*" },
] as const;

export type MediaSlotKey = (typeof MEDIA_SLOTS)[number]["key"];
