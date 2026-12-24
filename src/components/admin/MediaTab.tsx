// src/components/admin/MediaTab.tsx
"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Film, Image as ImageIcon, Upload } from "lucide-react";
import { MEDIA_SLOTS } from "@/lib/portfolioDefaults";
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

export default function MediaTab({
  onNotify,
  onRequestConfirm,
  onProfilePhotoChange,
}: {
  onNotify: (text: string, type?: ToastType) => void;
  onRequestConfirm: (req: ConfirmRequest) => void;
  onProfilePhotoChange?: (url: string | null) => void;
}) {
  const [assets, setAssets] = useState<MediaAssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string>("intro_video");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const uploadSectionRef = useRef<HTMLElement>(null);

  const handleFileSelect = (nextFile: File | null) => {
    setFile(nextFile);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextFile ? URL.createObjectURL(nextFile) : null;
    });
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const loadMedia = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/media");
      if (res.ok) {
        const data = (await res.json()) as { media: MediaAssetRow[] };
        setAssets(data.media);
        onProfilePhotoChange?.(
          data.media.find((m) => m.slot === "profile_photo")?.url ?? null,
        );
      }
    } catch {
      onNotify("Failed to load media library.", "error");
    } finally {
      setLoading(false);
    }
  }, [onNotify, onProfilePhotoChange]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { media: MediaAssetRow[] };
        if (active) setAssets(data.media);
      })
      .catch(() => {
        if (active) onNotify("Failed to load media library.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      onNotify("Select an image or video file first.", "error");
      return;
    }

    setUploading(true);
    try {
      const { publicUrl, storageKey } = await uploadFileToStorage(
        file,
        "media",
      );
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

      handleFileSelect(null);
      setTitle("");
      onNotify("Media uploaded successfully.");
      await loadMedia();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", "error");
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
      onNotify("Slot assignment updated.");
      await loadMedia();
    } else {
      onNotify("Failed to update slot.", "error");
    }
  };

  const confirmDeleteAsset = (asset: MediaAssetRow) => {
    onRequestConfirm({
      title: "Delete Media Asset",
      message: `Delete "${asset.title}" from your media library? Any portfolio slot using it will revert to the built-in default.`,
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await fetch(`/api/admin/media/${asset.id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          onNotify("Media deleted.");
          await loadMedia();
        } else {
          onNotify("Failed to delete media.", "error");
        }
      },
    });
  };

  const copyUrl = async (id: string, url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    onNotify("Public URL copied to clipboard.");
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const targetSlotForUpload = (slotKey: string) => {
    setSelectedSlot(slotKey);
    uploadSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#0b1130] md:text-3xl">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload videos and images, then assign them to portfolio section slots.
        </p>
      </header>

      {/* Upload Panel */}
      <section ref={uploadSectionRef} className={ADMIN_CARD_CLASS}>
        <div className="mb-4 flex items-center gap-2">
          <Upload className="h-4 w-4 text-[#4c1ae4]" />
          <h2 className="text-base font-semibold text-[#0b1130]">
            Upload Media
          </h2>
        </div>

        <form onSubmit={handleUpload} className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3">
            <FileDropzone
              id="media-upload-input"
              accept="image/*,video/*"
              file={file}
              onFileSelect={handleFileSelect}
              title="Drop image or video, or click to browse"
              hint="Supports MP4, WebM, PNG, JPG, WebP"
            />

            {previewUrl && file && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                {file.type.startsWith("video/") ? (
                  <video
                    src={previewUrl}
                    controls
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt="Selected preview"
                    className="aspect-video w-full object-cover"
                  />
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <div>
                <label htmlFor="media-title" className={ADMIN_LABEL_CLASS}>
                  Title (optional)
                </label>
                <input
                  id="media-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Portfolio Intro 2026"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="media-slot" className={ADMIN_LABEL_CLASS}>
                  Assign to Portfolio Slot
                </label>
                <select
                  id="media-slot"
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="">General Media Library (No Slot)</option>
                  {MEDIA_SLOTS.map((slot) => (
                    <option key={slot.key} value={slot.key}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading || !file}
              className={`${ADMIN_BTN_PRIMARY} w-full`}
            >
              {uploading ? "Uploading..." : "Upload Media"}
            </button>
          </div>
        </form>
      </section>

      {/* Portfolio Section Slots */}
      <section className={ADMIN_CARD_CLASS}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#0b1130]">
            Portfolio Section Slots
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {MEDIA_SLOTS.length} slots
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MEDIA_SLOTS.map((slot) => {
            const assigned = assets.find((a) => a.slot === slot.key);
            return (
              <div
                key={slot.key}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div>
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold tracking-wider text-[#4c1ae4] uppercase">
                        {slot.key}
                      </p>
                      <p className="truncate text-xs font-semibold text-[#0b1130]">
                        {slot.label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => targetSlotForUpload(slot.key)}
                      className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      {assigned ? "Replace" : "Upload"}
                    </button>
                  </div>

                  {assigned ? (
                    <div className="space-y-1.5">
                      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                        {assigned.type === "VIDEO" ? (
                          <video
                            src={assigned.url}
                            controls
                            className="aspect-video w-full object-cover"
                          />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={assigned.url}
                            alt={assigned.title}
                            className="aspect-video w-full object-cover"
                          />
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {assigned.title}
                      </p>
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-3 text-center">
                      <p className="text-xs text-slate-400">
                        Using built-in default asset
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Media Library */}
      <section className={ADMIN_CARD_CLASS}>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#0b1130]">All Media</h2>
          <span className="text-xs font-medium text-slate-500">
            {assets.length} {assets.length === 1 ? "item" : "items"}
          </span>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : assets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-600">
              No media uploaded yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Upload a video or image above to populate your library.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assets.map((asset) => {
              const isCopied = copiedId === asset.id;
              return (
                <div
                  key={asset.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div>
                    <div className="mb-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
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
                        <Film className="h-3.5 w-3.5 shrink-0 text-[#4c1ae4]" />
                      ) : (
                        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#4c1ae4]" />
                      )}
                      <p className="truncate text-sm font-semibold text-[#0b1130]">
                        {asset.title}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {(asset.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>

                  <div className="mt-3.5 space-y-2">
                    <select
                      value={asset.slot ?? ""}
                      onChange={(e) =>
                        void handleAssignSlot(asset.id, e.target.value)
                      }
                      className={`${ADMIN_INPUT_CLASS} py-1.5 text-xs`}
                    >
                      <option value="">Unassigned (Library Only)</option>
                      {MEDIA_SLOTS.map((slot) => (
                        <option key={slot.key} value={slot.key}>
                          Slot: {slot.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyUrl(asset.id, asset.url)}
                        className={`${ADMIN_BTN_SECONDARY} flex-1`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy URL
                          </>
                        )}
                      </button>
                      <DeleteIconButton
                        label="Delete media asset"
                        onClick={() => confirmDeleteAsset(asset)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
