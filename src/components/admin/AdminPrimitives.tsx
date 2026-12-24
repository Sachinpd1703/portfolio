// src/components/admin/AdminPrimitives.tsx
"use client";

import { useRef, useState, type DragEvent } from "react";
import { AlertCircle, CheckCircle2, FileUp, Trash2, X } from "lucide-react";

export type ToastType = "success" | "error";

export interface ToastMessage {
  id: number;
  text: string;
  type: ToastType;
}

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmText?: string;
  onConfirm: () => Promise<void> | void;
}

export const ADMIN_CARD_CLASS =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

export const ADMIN_INPUT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#4c1ae4] focus:ring-2 focus:ring-[#4c1ae4]/15";

export const ADMIN_LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold tracking-wider text-slate-600 uppercase";

export const ADMIN_BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#4c1ae4] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3f14c4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c1ae4] disabled:cursor-not-allowed disabled:opacity-50";

export const ADMIN_BTN_SECONDARY =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c1ae4] disabled:cursor-not-allowed disabled:opacity-50";

export function DeleteIconButton({
  onClick,
  label = "Delete",
  disabled = false,
}: {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </button>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        return (
          <div
            key={toast.id}
            role={isError ? "alert" : "status"}
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-lg ${
              isError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <p className="flex-1 leading-snug font-medium">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 opacity-60 transition hover:bg-black/5 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(0.1, bytes / 1024).toFixed(1)} KB`;
}

export function FileDropzone({
  accept,
  file,
  onFileSelect,
  title,
  hint,
  id,
}: {
  accept: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  title: string;
  hint: string;
  id: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      onFileSelect(dropped);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
        dragging
          ? "border-[#4c1ae4] bg-indigo-50"
          : file
            ? "border-[#4c1ae4]/40 bg-indigo-50/50"
            : "border-slate-300 bg-slate-50/70 hover:border-slate-400"
      }`}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        onChange={(e) => onFileSelect(e.target.files?.[0] ?? null)}
        className="sr-only"
      />

      {file ? (
        <div className="flex w-full items-center justify-between gap-3 text-left">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#0b1130]">
              {file.name}
            </p>
            <p className="text-xs text-slate-500">
              {formatFileSize(file.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onFileSelect(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Clear selected file"
            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="flex cursor-pointer flex-col items-center gap-1.5"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-[#4c1ae4]">
            <FileUp className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold text-[#0b1130]">{title}</span>
          <span className="text-xs text-slate-500">{hint}</span>
        </label>
      )}
    </div>
  );
}
