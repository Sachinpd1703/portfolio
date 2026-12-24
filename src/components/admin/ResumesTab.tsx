// src/components/admin/ResumesTab.tsx
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  DEFAULT_RESUME_CONTENT,
  type ResumeContentData,
} from "@/lib/portfolioDefaults";
import { uploadFileToStorage } from "@/lib/uploadClient";

interface ResumeVersionRow {
  id: string;
  title: string;
  versionLabel: string;
  fileUrl: string;
  fileSizeBytes: number;
  isActive: boolean;
  createdAt: string;
}

export default function ResumesTab() {
  const [resumes, setResumes] = useState<ResumeVersionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // PDF upload form state
  const [title, setTitle] = useState("Sachin Prasad Resume");
  const [versionLabel, setVersionLabel] = useState("v1.0");
  const [file, setFile] = useState<File | null>(null);
  const [setActive, setSetActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Resume text content state
  const [summary, setSummary] = useState(DEFAULT_RESUME_CONTENT.summary);
  const [highlightSkillsText, setHighlightSkillsText] = useState(
    DEFAULT_RESUME_CONTENT.highlightSkills.join(", "),
  );
  const [fullSkillsJson, setFullSkillsJson] = useState(
    JSON.stringify(DEFAULT_RESUME_CONTENT.fullSkills, null, 2),
  );
  const [experienceJson, setExperienceJson] = useState(
    JSON.stringify(DEFAULT_RESUME_CONTENT.experience, null, 2),
  );
  const [savingContent, setSavingContent] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [resumesRes, contentRes] = await Promise.all([
        fetch("/api/admin/resumes"),
        fetch("/api/admin/resume-content"),
      ]);

      if (resumesRes.ok) {
        const data = (await resumesRes.json()) as { resumes: ResumeVersionRow[] };
        setResumes(data.resumes);
      }

      if (contentRes.ok) {
        const data = (await contentRes.json()) as { content: ResumeContentData };
        setSummary(data.content.summary);
        setHighlightSkillsText(data.content.highlightSkills.join(", "));
        setFullSkillsJson(JSON.stringify(data.content.fullSkills, null, 2));
        setExperienceJson(JSON.stringify(data.content.experience, null, 2));
      }
    } catch {
      setErrorMsg("Failed to load resume data.");
    } finally {
      setLoading(false);
    }
  }, []);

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
          if (active) {
            setSummary(data.content.summary);
            setHighlightSkillsText(data.content.highlightSkills.join(", "));
            setFullSkillsJson(JSON.stringify(data.content.fullSkills, null, 2));
            setExperienceJson(JSON.stringify(data.content.experience, null, 2));
          }
        }
      })
      .catch(() => {
        if (active) setErrorMsg("Failed to load resume data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUploadPdf = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Please select a PDF file.");
      return;
    }

    setUploading(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const { publicUrl, storageKey } = await uploadFileToStorage(file, "resumes");
      const res = await fetch("/api/admin/resumes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          versionLabel,
          fileUrl: publicUrl,
          storageKey,
          fileSizeBytes: file.size,
          isActive: setActive,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save resume version.");

      setFile(null);
      setStatusMsg("Resume PDF uploaded and saved.");
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleActivate = async (id: string) => {
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch(`/api/admin/resumes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: true }),
    });
    if (res.ok) {
      setStatusMsg("Active resume updated.");
      await loadData();
    } else {
      setErrorMsg("Failed to activate resume.");
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch(`/api/admin/resumes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg("Resume version deleted.");
      await loadData();
    } else {
      setErrorMsg("Failed to delete resume.");
    }
  };

  const handleSaveContent = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setSavingContent(true);

    try {
      const highlightSkills = highlightSkillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const fullSkills = JSON.parse(fullSkillsJson);
      const experience = JSON.parse(experienceJson);

      const res = await fetch("/api/admin/resume-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary,
          highlightSkills,
          fullSkills,
          experience,
        }),
      });

      if (!res.ok) throw new Error("Failed to save resume content.");
      setStatusMsg("Resume text content saved.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Invalid JSON in skills or experience.",
      );
    } finally {
      setSavingContent(false);
    }
  };

  return (
    <div className="space-y-8">
      {(statusMsg || errorMsg) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            errorMsg
              ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {errorMsg || statusMsg}
        </div>
      )}

      {/* Upload New Resume Version */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <Upload className="h-5 w-5 text-cyan-400" />
          Upload Resume PDF Version
        </h2>

        <form onSubmit={handleUploadPdf} className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            required
            className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
          />
          <input
            type="text"
            value={versionLabel}
            onChange={(e) => setVersionLabel(e.target.value)}
            placeholder="Version (e.g. v2.1)"
            required
            className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
          />
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-cyan-300"
          />
          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={setActive}
                onChange={(e) => setSetActive(e.target.checked)}
                className="rounded border-white/20"
              />
              Set Active
            </label>
            <button
              type="submit"
              disabled={uploading}
              className="rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </div>
        </form>
      </section>

      {/* Resume Versions List */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <FileText className="h-5 w-5 text-cyan-400" />
          Resume Versions
        </h2>

        {loading ? (
          <p className="text-sm text-slate-400">Loading resume versions...</p>
        ) : resumes.length === 0 ? (
          <p className="text-sm text-slate-400">
            No uploaded versions yet. Your portfolio currently falls back to{" "}
            <code className="text-cyan-300">/Sachin_Prasad.pdf</code>.
          </p>
        ) : (
          <div className="space-y-3">
            {resumes.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{r.title}</span>
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                      {r.versionLabel}
                    </span>
                    {r.isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Uploaded {new Date(r.createdAt).toLocaleString()} •{" "}
                    {(r.fileSizeBytes / 1024).toFixed(1)} KB
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={r.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    Preview <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {!r.isActive && (
                    <button
                      type="button"
                      onClick={() => void handleActivate(r.id)}
                      className="rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500/30"
                    >
                      Set Active
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDelete(r.id)}
                    aria-label="Delete resume version"
                    className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Editable Resume Card Content */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Resume Card Text (Summary, Skills & Experience)
        </h2>

        <form onSubmit={handleSaveContent} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300 uppercase tracking-wider">
              Summary
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 p-3 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300 uppercase tracking-wider">
              Highlight Skills (comma-separated)
            </label>
            <input
              type="text"
              value={highlightSkillsText}
              onChange={(e) => setHighlightSkillsText(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300 uppercase tracking-wider">
                Full Skills Categories (JSON)
              </label>
              <textarea
                rows={10}
                value={fullSkillsJson}
                onChange={(e) => setFullSkillsJson(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 p-3 font-mono text-xs text-cyan-100 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300 uppercase tracking-wider">
                Experience Items (JSON)
              </label>
              <textarea
                rows={10}
                value={experienceJson}
                onChange={(e) => setExperienceJson(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/80 p-3 font-mono text-xs text-cyan-100 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingContent}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingContent ? "Saving..." : "Save Resume Content"}
          </button>
        </form>
      </section>
    </div>
  );
}
