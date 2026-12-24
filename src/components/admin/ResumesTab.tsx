// src/components/admin/ResumesTab.tsx
"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  Layers,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  DEFAULT_RESUME_CONTENT,
  type ExperienceItem,
  type ResumeContentData,
  type SkillCategory,
} from "@/lib/portfolioDefaults";
import { uploadFileToStorage } from "@/lib/uploadClient";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  DeleteIconButton,
  FileDropzone,
  type ConfirmRequest,
  type ToastType,
} from "./AdminPrimitives";

interface ResumeVersionRow {
  id: string;
  title: string;
  versionLabel: string;
  fileUrl: string;
  fileSizeBytes: number;
  isActive: boolean;
  createdAt: string;
}

export default function ResumesTab({
  adminEmail,
  profilePhotoUrl,
  onProfilePhotoChange,
  onNotify,
  onRequestConfirm,
}: {
  adminEmail: string;
  profilePhotoUrl?: string | null;
  onProfilePhotoChange?: (url: string | null) => void;
  onNotify: (text: string, type?: ToastType) => void;
  onRequestConfirm: (req: ConfirmRequest) => void;
}) {
  const [resumes, setResumes] = useState<ResumeVersionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const userInitial = adminEmail.charAt(0).toUpperCase() || "A";

  // PDF upload form state
  const [title, setTitle] = useState("Sachin Prasad Resume");
  const [versionLabel, setVersionLabel] = useState("v1.0");
  const [file, setFile] = useState<File | null>(null);
  const [setActive, setSetActive] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Resume content state (visual)
  const [summary, setSummary] = useState(DEFAULT_RESUME_CONTENT.summary);
  const [highlightSkills, setHighlightSkills] = useState<string[]>(
    DEFAULT_RESUME_CONTENT.highlightSkills,
  );
  const [newHighlight, setNewHighlight] = useState("");
  const [fullSkills, setFullSkills] = useState<SkillCategory[]>(
    DEFAULT_RESUME_CONTENT.fullSkills,
  );
  const [categoryDrafts, setCategoryDrafts] = useState<Record<number, string>>(
    {},
  );
  const [experience, setExperience] = useState<ExperienceItem[]>(
    DEFAULT_RESUME_CONTENT.experience,
  );

  // Editor mode toggle
  const [jsonMode, setJsonMode] = useState(false);
  const [fullSkillsJson, setFullSkillsJson] = useState(
    JSON.stringify(DEFAULT_RESUME_CONTENT.fullSkills, null, 2),
  );
  const [experienceJson, setExperienceJson] = useState(
    JSON.stringify(DEFAULT_RESUME_CONTENT.experience, null, 2),
  );
  const [isDirty, setIsDirty] = useState(false);
  const [savingContent, setSavingContent] = useState(false);

  const hydrateContent = useCallback((content: ResumeContentData) => {
    setSummary(content.summary);
    setHighlightSkills(content.highlightSkills);
    setFullSkills(content.fullSkills);
    setExperience(content.experience);
    setFullSkillsJson(JSON.stringify(content.fullSkills, null, 2));
    setExperienceJson(JSON.stringify(content.experience, null, 2));
    setIsDirty(false);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [resumesRes, contentRes] = await Promise.all([
        fetch("/api/admin/resumes"),
        fetch("/api/admin/resume-content"),
      ]);

      if (resumesRes.ok) {
        const data = (await resumesRes.json()) as {
          resumes: ResumeVersionRow[];
        };
        setResumes(data.resumes);
      }

      if (contentRes.ok) {
        const data = (await contentRes.json()) as {
          content: ResumeContentData;
        };
        hydrateContent(data.content);
      }
    } catch {
      onNotify("Failed to load resume data.", "error");
    } finally {
      setLoading(false);
    }
  }, [hydrateContent, onNotify]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/resumes"),
      fetch("/api/admin/resume-content"),
    ])
      .then(async ([resumesRes, contentRes]) => {
        if (!active) return;
        if (resumesRes.ok) {
          const data = (await resumesRes.json()) as {
            resumes: ResumeVersionRow[];
          };
          if (active) setResumes(data.resumes);
        }
        if (contentRes.ok) {
          const data = (await contentRes.json()) as {
            content: ResumeContentData;
          };
          if (active) hydrateContent(data.content);
        }
      })
      .catch(() => {
        if (active) onNotify("Failed to load resume data.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hydrateContent, onNotify]);

  const handleProfilePhotoUpload = async (selectedFile: File | null) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      onNotify("Please select a valid image file.", "error");
      return;
    }

    setUploadingPhoto(true);
    try {
      const { publicUrl, storageKey } = await uploadFileToStorage(
        selectedFile,
        "media",
      );
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slot: "profile_photo",
          title: "Profile Photo",
          url: publicUrl,
          storageKey,
          mimeType: selectedFile.type,
          fileSizeBytes: selectedFile.size,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save profile photo.");

      onProfilePhotoChange?.(publicUrl);
      onNotify("Profile photo updated.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Photo upload failed.",
        "error",
      );
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  const confirmRemoveProfilePhoto = () => {
    onRequestConfirm({
      title: "Remove Profile Photo",
      message:
        "Remove your profile photo? Your admin profile icons will revert to your initial letter.",
      confirmText: "Remove",
      onConfirm: async () => {
        const listRes = await fetch("/api/admin/media");
        if (!listRes.ok) {
          onNotify("Failed to remove profile photo.", "error");
          return;
        }
        const listData = (await listRes.json()) as {
          media: { id: string; slot: string | null }[];
        };
        const current = listData.media.find((m) => m.slot === "profile_photo");
        if (!current) {
          onProfilePhotoChange?.(null);
          return;
        }
        const delRes = await fetch(`/api/admin/media/${current.id}`, {
          method: "DELETE",
        });
        if (delRes.ok) {
          onProfilePhotoChange?.(null);
          onNotify("Profile photo removed.");
        } else {
          onNotify("Failed to remove profile photo.", "error");
        }
      },
    });
  };

  const handleUploadPdf = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      onNotify("Please select a PDF file first.", "error");
      return;
    }

    setUploading(true);
    try {
      const { publicUrl, storageKey } = await uploadFileToStorage(
        file,
        "resumes",
      );
      const res = await fetch("/api/admin/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          versionLabel: versionLabel.trim(),
          fileUrl: publicUrl,
          storageKey,
          fileSizeBytes: file.size,
          isActive: setActive,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok)
        throw new Error(data.error || "Failed to save resume version.");

      setFile(null);
      onNotify("Resume PDF uploaded and saved.");
      await loadData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleActivate = async (id: string) => {
    const res = await fetch(`/api/admin/resumes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: true }),
    });
    if (res.ok) {
      onNotify("Active resume updated.");
      await loadData();
    } else {
      onNotify("Failed to activate resume.", "error");
    }
  };

  const confirmDeleteResume = (row: ResumeVersionRow) => {
    onRequestConfirm({
      title: "Delete Resume Version",
      message: `Delete "${row.title}" (${row.versionLabel})? This action cannot be undone.`,
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await fetch(`/api/admin/resumes/${row.id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          onNotify("Resume version deleted.");
          await loadData();
        } else {
          onNotify("Failed to delete resume.", "error");
        }
      },
    });
  };

  const handleToggleJsonMode = () => {
    if (!jsonMode) {
      setFullSkillsJson(JSON.stringify(fullSkills, null, 2));
      setExperienceJson(JSON.stringify(experience, null, 2));
      setJsonMode(true);
      return;
    }

    try {
      const parsedSkills = JSON.parse(fullSkillsJson) as SkillCategory[];
      const parsedExp = JSON.parse(experienceJson) as ExperienceItem[];
      if (!Array.isArray(parsedSkills) || !Array.isArray(parsedExp)) {
        throw new Error("Both fields must be JSON arrays.");
      }
      setFullSkills(parsedSkills);
      setExperience(parsedExp);
      setJsonMode(false);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? `Fix JSON before switching back: ${err.message}`
          : "Invalid JSON syntax.",
        "error",
      );
    }
  };

  const handleSaveContent = async (e: FormEvent) => {
    e.preventDefault();
    setSavingContent(true);

    try {
      const nextSkills = jsonMode
        ? (JSON.parse(fullSkillsJson) as SkillCategory[])
        : fullSkills;
      const nextExperience = jsonMode
        ? (JSON.parse(experienceJson) as ExperienceItem[])
        : experience;

      if (!Array.isArray(nextSkills) || !Array.isArray(nextExperience)) {
        throw new Error("Skills and Experience must be valid arrays.");
      }

      const res = await fetch("/api/admin/resume-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: summary.trim(),
          highlightSkills,
          fullSkills: nextSkills,
          experience: nextExperience,
        }),
      });

      if (!res.ok) throw new Error("Failed to save resume content.");

      setFullSkills(nextSkills);
      setExperience(nextExperience);
      setFullSkillsJson(JSON.stringify(nextSkills, null, 2));
      setExperienceJson(JSON.stringify(nextExperience, null, 2));
      setIsDirty(false);
      onNotify("Resume content saved.");
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : "Invalid JSON in skills or experience.",
        "error",
      );
    } finally {
      setSavingContent(false);
    }
  };

  // Highlight skill helpers
  const addHighlightSkill = () => {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    if (!highlightSkills.includes(trimmed)) {
      setHighlightSkills((prev) => [...prev, trimmed]);
      setIsDirty(true);
    }
    setNewHighlight("");
  };

  const removeHighlightSkill = (idx: number) => {
    setHighlightSkills((prev) => prev.filter((_, i) => i !== idx));
    setIsDirty(true);
  };

  // Skill category helpers
  const addSkillCategory = () => {
    setFullSkills((prev) => [...prev, { category: "New Category", items: [] }]);
    setIsDirty(true);
  };

  const updateCategoryName = (catIdx: number, name: string) => {
    setFullSkills((prev) =>
      prev.map((cat, i) => (i === catIdx ? { ...cat, category: name } : cat)),
    );
    setIsDirty(true);
  };

  const removeCategory = (catIdx: number) => {
    setFullSkills((prev) => prev.filter((_, i) => i !== catIdx));
    setIsDirty(true);
  };

  const addSkillToCategory = (catIdx: number) => {
    const draft = (categoryDrafts[catIdx] ?? "").trim();
    if (!draft) return;
    setFullSkills((prev) =>
      prev.map((cat, i) =>
        i === catIdx && !cat.items.includes(draft)
          ? { ...cat, items: [...cat.items, draft] }
          : cat,
      ),
    );
    setCategoryDrafts((prev) => ({ ...prev, [catIdx]: "" }));
    setIsDirty(true);
  };

  const removeSkillFromCategory = (catIdx: number, itemIdx: number) => {
    setFullSkills((prev) =>
      prev.map((cat, i) =>
        i === catIdx
          ? { ...cat, items: cat.items.filter((_, j) => j !== itemIdx) }
          : cat,
      ),
    );
    setIsDirty(true);
  };

  // Experience helpers
  const addExperience = () => {
    setExperience((prev) => [
      ...prev,
      { role: "", period: "", company: "", bullets: [""] },
    ]);
    setIsDirty(true);
  };

  const updateExperienceField = (
    idx: number,
    field: "role" | "period" | "company",
    value: string,
  ) => {
    setExperience((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    );
    setIsDirty(true);
  };

  const removeExperience = (idx: number) => {
    setExperience((prev) => prev.filter((_, i) => i !== idx));
    setIsDirty(true);
  };

  const addBullet = (expIdx: number) => {
    setExperience((prev) =>
      prev.map((item, i) =>
        i === expIdx ? { ...item, bullets: [...item.bullets, ""] } : item,
      ),
    );
    setIsDirty(true);
  };

  const updateBullet = (expIdx: number, bulletIdx: number, value: string) => {
    setExperience((prev) =>
      prev.map((item, i) =>
        i === expIdx
          ? {
              ...item,
              bullets: item.bullets.map((b, j) => (j === bulletIdx ? value : b)),
            }
          : item,
      ),
    );
    setIsDirty(true);
  };

  const removeBullet = (expIdx: number, bulletIdx: number) => {
    setExperience((prev) =>
      prev.map((item, i) =>
        i === expIdx
          ? {
              ...item,
              bullets: item.bullets.filter((_, j) => j !== bulletIdx),
            }
          : item,
      ),
    );
    setIsDirty(true);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#0b1130] md:text-3xl">
          Resumes &amp; Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your profile photo, upload PDF resume versions, and edit the
          summary, skills, and experience shown on your portfolio.
        </p>
      </header>

      {/* Profile Photo */}
      <section className={ADMIN_CARD_CLASS}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#4c1ae4] text-xl font-bold text-white ring-2 ring-[#818cf8] ring-offset-2 ring-offset-white">
              {profilePhotoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profilePhotoUrl}
                  alt="Profile photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                userInitial
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0b1130]">
                Profile Photo
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Used across the admin sidebar and top bar profile icons only.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={(e) =>
                void handleProfilePhotoUpload(e.target.files?.[0] ?? null)
              }
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploadingPhoto}
              onClick={() => photoInputRef.current?.click()}
              className={ADMIN_BTN_PRIMARY}
            >
              <Camera className="h-4 w-4" />
              {uploadingPhoto
                ? "Uploading..."
                : profilePhotoUrl
                  ? "Change Photo"
                  : "Upload Photo"}
            </button>
            {profilePhotoUrl && (
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={confirmRemoveProfilePhoto}
                className={ADMIN_BTN_SECONDARY}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Upload PDF & Versions */}
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <section className={ADMIN_CARD_CLASS}>
          <div className="mb-4 flex items-center gap-2">
            <Upload className="h-4 w-4 text-[#4c1ae4]" />
            <h2 className="text-base font-semibold text-[#0b1130]">
              Upload Resume PDF
            </h2>
          </div>

          <form onSubmit={handleUploadPdf} className="space-y-3.5">
            <div>
              <label htmlFor="resume-title" className={ADMIN_LABEL_CLASS}>
                Title
              </label>
              <input
                id="resume-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="resume-version" className={ADMIN_LABEL_CLASS}>
                Version Label
              </label>
              <input
                id="resume-version"
                type="text"
                value={versionLabel}
                onChange={(e) => setVersionLabel(e.target.value)}
                placeholder="e.g. v2.1"
                required
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <FileDropzone
              id="resume-pdf-input"
              accept="application/pdf"
              file={file}
              onFileSelect={setFile}
              title="Drop PDF or click to browse"
              hint="PDF documents only"
            />

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
              <input
                type="checkbox"
                checked={setActive}
                onChange={(e) => setSetActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-[#4c1ae4]"
              />
              Set as active resume immediately
            </label>

            <button
              type="submit"
              disabled={uploading}
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </form>
        </section>

        <section className={ADMIN_CARD_CLASS}>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#4c1ae4]" />
              <h2 className="text-base font-semibold text-[#0b1130]">
                Resume Versions
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {resumes.length} {resumes.length === 1 ? "version" : "versions"}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <p className="text-sm font-medium text-slate-600">
                No uploaded versions yet.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Your portfolio currently falls back to{" "}
                <code className="rounded bg-indigo-50 px-1.5 py-0.5 text-[#4c1ae4]">
                  /Sachin_Prasad.pdf
                </code>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {resumes.map((r) => (
                <div
                  key={r.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                    r.isActive
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-slate-200 bg-slate-50/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#0b1130]">
                        {r.title}
                      </span>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {r.versionLabel}
                      </span>
                      {r.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString()} ·{" "}
                      {(r.fileSizeBytes / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={ADMIN_BTN_SECONDARY}
                    >
                      Preview
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    {!r.isActive && (
                      <button
                        type="button"
                        onClick={() => void handleActivate(r.id)}
                        className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-[#4c1ae4] transition-colors hover:bg-indigo-100"
                      >
                        Set Active
                      </button>
                    )}
                    <DeleteIconButton
                      label="Delete resume version"
                      onClick={() => confirmDeleteResume(r)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Resume Content Editor */}
      <section className={ADMIN_CARD_CLASS}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            {jsonMode ? (
              <Code2 className="h-4 w-4 text-[#4c1ae4]" />
            ) : (
              <Layers className="h-4 w-4 text-[#4c1ae4]" />
            )}
            <h2 className="text-base font-semibold text-[#0b1130]">
              Resume Card Content
            </h2>
            {isDirty && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                Unsaved changes
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleJsonMode}
            className={ADMIN_BTN_SECONDARY}
          >
            {jsonMode ? (
              <>
                <Layers className="h-3.5 w-3.5" />
                Visual Editor
              </>
            ) : (
              <>
                <Code2 className="h-3.5 w-3.5" />
                Edit Raw JSON
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSaveContent} className="space-y-6">
          {/* Summary */}
          <div>
            <label htmlFor="resume-summary" className={ADMIN_LABEL_CLASS}>
              Summary
            </label>
            <textarea
              id="resume-summary"
              rows={3}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setIsDirty(true);
              }}
              className={`${ADMIN_INPUT_CLASS} resize-y`}
            />
          </div>

          {/* Highlight Skills */}
          <div>
            <label className={ADMIN_LABEL_CLASS}>Highlight Skills</label>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {highlightSkills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeHighlightSkill(idx)}
                      aria-label={`Remove ${skill}`}
                      className="rounded text-indigo-500 transition hover:text-indigo-900"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {highlightSkills.length === 0 && (
                  <span className="text-xs text-slate-400">
                    No highlight skills yet.
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addHighlightSkill();
                    }
                  }}
                  placeholder="Type a skill and press Enter..."
                  className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                />
                <button
                  type="button"
                  onClick={addHighlightSkill}
                  className={ADMIN_BTN_SECONDARY}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {jsonMode ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label className={ADMIN_LABEL_CLASS}>
                  Full Skills Categories (JSON)
                </label>
                <textarea
                  rows={14}
                  value={fullSkillsJson}
                  onChange={(e) => {
                    setFullSkillsJson(e.target.value);
                    setIsDirty(true);
                  }}
                  className={`${ADMIN_INPUT_CLASS} bg-slate-900 font-mono text-xs leading-relaxed text-indigo-100`}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>
                  Experience Items (JSON)
                </label>
                <textarea
                  rows={14}
                  value={experienceJson}
                  onChange={(e) => {
                    setExperienceJson(e.target.value);
                    setIsDirty(true);
                  }}
                  className={`${ADMIN_INPUT_CLASS} bg-slate-900 font-mono text-xs leading-relaxed text-indigo-100`}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Full Skills Visual Editor */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className={ADMIN_LABEL_CLASS}>
                    Full Skills Categories
                  </span>
                  <button
                    type="button"
                    onClick={addSkillCategory}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Category
                  </button>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {fullSkills.map((cat, catIdx) => (
                    <div
                      key={catIdx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                    >
                      <div className="mb-2.5 flex items-center gap-2">
                        <input
                          type="text"
                          value={cat.category}
                          onChange={(e) =>
                            updateCategoryName(catIdx, e.target.value)
                          }
                          placeholder="Category name"
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs font-semibold`}
                        />
                        <button
                          type="button"
                          onClick={() => removeCategory(catIdx)}
                          aria-label="Remove category"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mb-2.5 flex flex-wrap gap-1.5">
                        {cat.items.map((item, itemIdx) => (
                          <span
                            key={`${item}-${itemIdx}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() =>
                                removeSkillFromCategory(catIdx, itemIdx)
                              }
                              aria-label={`Remove ${item}`}
                              className="text-slate-400 transition hover:text-slate-900"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={categoryDrafts[catIdx] ?? ""}
                          onChange={(e) =>
                            setCategoryDrafts((prev) => ({
                              ...prev,
                              [catIdx]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addSkillToCategory(catIdx);
                            }
                          }}
                          placeholder="Add skill..."
                          className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                        />
                        <button
                          type="button"
                          onClick={() => addSkillToCategory(catIdx)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 text-slate-600 transition hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Experience Visual Editor */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className={ADMIN_LABEL_CLASS}>Experience</span>
                  <button
                    type="button"
                    onClick={addExperience}
                    className={ADMIN_BTN_SECONDARY}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Experience
                  </button>
                </div>

                <div className="space-y-4">
                  {experience.map((exp, expIdx) => (
                    <div
                      key={expIdx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="grid flex-1 gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            value={exp.role}
                            onChange={(e) =>
                              updateExperienceField(
                                expIdx,
                                "role",
                                e.target.value,
                              )
                            }
                            placeholder="Role title"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs font-medium`}
                          />
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) =>
                              updateExperienceField(
                                expIdx,
                                "company",
                                e.target.value,
                              )
                            }
                            placeholder="Company"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            value={exp.period}
                            onChange={(e) =>
                              updateExperienceField(
                                expIdx,
                                "period",
                                e.target.value,
                              )
                            }
                            placeholder="e.g. 08/2025 – 02/2026"
                            className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeExperience(expIdx)}
                          aria-label="Remove experience entry"
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Key Achievements / Bullets
                        </p>
                        {exp.bullets.map((bullet, bulletIdx) => (
                          <div key={bulletIdx} className="flex gap-2">
                            <input
                              type="text"
                              value={bullet}
                              onChange={(e) =>
                                updateBullet(expIdx, bulletIdx, e.target.value)
                              }
                              placeholder="Describe an impact or responsibility..."
                              className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                            />
                            <button
                              type="button"
                              onClick={() => removeBullet(expIdx, bulletIdx)}
                              aria-label="Remove bullet"
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200 hover:text-red-600"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addBullet(expIdx)}
                          className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#4c1ae4] transition hover:text-[#3f14c4]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add bullet
                        </button>
                      </div>
                    </div>
                  ))}
                  {experience.length === 0 && (
                    <p className="text-xs text-slate-500">
                      No experience entries yet. Click &ldquo;Add
                      Experience&rdquo; to create one.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-500">
              {isDirty
                ? "You have unsaved edits to your resume card."
                : "All changes are saved."}
            </p>
            <button
              type="submit"
              disabled={savingContent}
              className={ADMIN_BTN_PRIMARY}
            >
              <Save className="h-4 w-4" />
              {savingContent ? "Saving..." : "Save Resume Content"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
