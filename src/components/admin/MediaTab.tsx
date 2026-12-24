// src/components/admin/MediaTab.tsx
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Copy, Film, Image as ImageIcon, Trash2, Upload } from "lucide-react";
import { MEDIA_SLOTS } from "@/lib/portfolioDefaults";
import { uploadFileToStorage } from "@/lib/uploadClient";

interface MediaAssetRow {
  id: string;
  slot: string | null;
  type: "VIDEO" | "IMAGE" | "OTHER";
  title: string;
  url: string;
  mimeType: string;
  fileSizeBytes: number;
  isActive: boolean;
  updatedAt: string;
}

export default function MediaTab() {
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string>("intro_video");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadMedia = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/media");
      if (res.ok) {
        const data = (await res.json()) as { media: MediaAssetRow[] };
        setAssets(data.media);
      }
    } catch {
      setErrorMsg("Failed to load media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { media: MediaAssetRow[] };
        if (active) setAssets(data.media);
      })
      .catch(() => {
        if (active) setErrorMsg("Failed to load media library.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Select an image or video file first.");
      return;
    }

    setUploading(true);
    setErrorMsg("");
    setStatusMsg("");

    try {
      const { publicUrl, storageKey } = await uploadFileToStorage(file, "media");
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slot: selectedSlot || null,
          title: title.trim() || file.name,
          url: publicUrl,
          storageKey,
          mimeType: file.type || "application/octet-stream",
          fileSizeBytes: file.size,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save media.");

      setFile(null);
      setTitle("");
      setStatusMsg("Media uploaded successfully.");
      await loadMedia();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAssignSlot = async (id: string, slot: string) => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot: slot || null }),
    });
    if (res.ok) {
      setStatusMsg("Slot updated.");
      await loadMedia();
    } else {
      setErrorMsg("Failed to update slot.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg("Media deleted.");
      await loadMedia();
    } else {
      setErrorMsg("Failed to delete media.");
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setStatusMsg("Copied public URL to clipboard.");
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

      {/* Upload Form */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <Upload className="h-5 w-5 text-cyan-400" />
          Upload Video, Photo, or Media Asset
        </h2>

        <form onSubmit={handleUpload} className="grid gap-4 md:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (optional)"
            className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
          />

          <select
            value={selectedSlot}
            onChange={(e) => setSelectedSlot(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-sm text-white focus:border-cyan-400/50 focus:outline-none"
          >
            <option value="">General Media Library (No Slot)</option>
            {MEDIA_SLOTS.map((slot) => (
              <option key={slot.key} value={slot.key}>
                {slot.label}
              </option>
            ))}
          </select>

          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-cyan-300"
          />

          <button
            type="submit"
            disabled={uploading}
            className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload Media"}
          </button>
        </form>
      </section>

      {/* Active Slots Overview */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Portfolio Section Slots
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MEDIA_SLOTS.map((slot) => {
            const assigned = assets.find((a) => a.slot === slot.key);
            return (
              <div
                key={slot.key}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-4"
              >
                <div>
                  <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
                    {slot.key}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-white">
                    {slot.label}
                  </p>
                </div>

                {assigned ? (
                  <div className="mt-3 space-y-2">
                    {assigned.type === "VIDEO" ? (
                      <video
                        src={assigned.url}
                        controls
                        className="aspect-video w-full rounded-lg border border-white/10 bg-black object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={assigned.url}
                        alt={assigned.title}
                        className="aspect-video w-full rounded-lg border border-white/10 object-cover"
                      />
                    )}
                    <p className="truncate text-xs text-slate-400">
                      {assigned.title}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">
                    Using built-in default asset.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Full Media Library */}
      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Media Library</h2>

        {loading ? (
          <p className="text-sm text-slate-400">Loading media library...</p>
        ) : assets.length === 0 ? (
          <p className="text-sm text-slate-400">No media uploaded yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-950/70 p-4"
              >
                <div>
                  <div className="mb-3 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                    {asset.type === "VIDEO" ? (
                      <video
                        src={asset.url}
                        controls
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={asset.url}
                        alt={asset.title}
                        className="aspect-video w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {asset.type === "VIDEO" ? (
                      <Film className="h-4 w-4 text-cyan-400" />
                    ) : (
                      <ImageIcon className="h-4 w-4 text-cyan-400" />
                    )}
                    <p className="truncate text-sm font-medium text-white">
                      {asset.title}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {(asset.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <select
                    value={asset.slot ?? ""}
                    onChange={(e) => void handleAssignSlot(asset.id, e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-400/50 focus:outline-none"
                  >
                    <option value="">Unassigned (Library Only)</option>
                    {MEDIA_SLOTS.map((slot) => (
                      <option key={slot.key} value={slot.key}>
                        Slot: {slot.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void copyUrl(asset.url)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(asset.id)}
                      aria-label="Delete media asset"
                      className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
