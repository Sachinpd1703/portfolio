// src/components/admin/ContactsTab.tsx
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, RefreshCw, Save, Trash2, X } from "lucide-react";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  type ConfirmRequest,
  type ToastType,
} from "./AdminPrimitives";

type ContactStatus = "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
type SortBy = "createdAt" | "status";
type SortOrder = "asc" | "desc";

interface ContactRow {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  adminNotes: string;
  createdAt: string;
}

const PAGE_SIZE = 10;
const STATUS_OPTIONS: ContactStatus[] = [
  "UNREAD",
  "READ",
  "REPLIED",
  "ARCHIVED",
];

function formatStatusLabel(status: "ALL" | ContactStatus): string {
  if (status === "ALL") return "All";
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function getStatusBadgeClass(status: ContactStatus): string {
  switch (status) {
    case "UNREAD":
      return "bg-indigo-50 text-indigo-700";
    case "READ":
      return "bg-amber-50 text-amber-700";
    case "REPLIED":
      return "bg-emerald-50 text-emerald-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function ContactsTab({
  onNotify,
  onUnreadCountChange,
  onRequestConfirm,
  initialSelectedId,
  onClearInitialSelected,
}: {
  onNotify: (text: string, type?: ToastType) => void;
  onUnreadCountChange?: (count: number) => void;
  onRequestConfirm: (req: ConfirmRequest) => void;
  initialSelectedId?: string | null;
  onClearInitialSelected?: () => void;
}) {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [filter, setFilter] = useState<"ALL" | ContactStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [savingNote, setSavingNote] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const modalOverlayRef = useRef<HTMLDivElement | null>(null);

  const hydrateContacts = useCallback(
    (rows: ContactRow[]) => {
      setContacts(rows);
      const drafts: Record<string, string> = {};
      for (const c of rows) {
        drafts[c.id] = c.adminNotes;
      }
      setNotesDraft(drafts);
      onUnreadCountChange?.(rows.filter((c) => c.status === "UNREAD").length);
    },
    [onUnreadCountChange],
  );

  const loadContacts = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const res = await fetch("/api/admin/contacts");
        if (res.ok) {
          const data = (await res.json()) as { contacts: ContactRow[] };
          hydrateContacts(data.contacts);
        }
      } catch {
        onNotify("Failed to load contact messages.", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hydrateContacts, onNotify],
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/contacts")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { contacts: ContactRow[] };
        if (!active) return;
        hydrateContacts(data.contacts);
        if (
          initialSelectedId &&
          data.contacts.some((c) => c.id === initialSelectedId)
        ) {
          setActiveContactId(initialSelectedId);
          onClearInitialSelected?.();
        }
      })
      .catch(() => {
        if (active) onNotify("Failed to load contact messages.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hydrateContacts, initialSelectedId, onClearInitialSelected, onNotify]);

  useEffect(() => {
    if (!activeContactId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveContactId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeContactId]);

  const activeContact = useMemo(
    () => contacts.find((c) => c.id === activeContactId) ?? null,
    [contacts, activeContactId],
  );

  const unreadCount = useMemo(
    () => contacts.filter((c) => c.status === "UNREAD").length,
    [contacts],
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = contacts.filter((c) => {
      if (filter !== "ALL" && c.status !== filter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const dir = sortOrder === "asc" ? 1 : -1;
      if (sortBy === "status") {
        return a.status.localeCompare(b.status) * dir;
      }
      return (
        (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
        dir
      );
    });
  }, [contacts, filter, searchQuery, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filteredAndSorted.slice(startIdx, startIdx + PAGE_SIZE);
  const startDisplay = filteredAndSorted.length > 0 ? startIdx + 1 : 0;
  const endDisplay = Math.min(startIdx + PAGE_SIZE, filteredAndSorted.length);

  const handleSortChange = (col: SortBy) => {
    if (sortBy === col) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortOrder(col === "createdAt" ? "desc" : "asc");
    }
  };

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    const res = await fetch(`/api/admin/contacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onNotify(`Marked as ${status.toLowerCase()}.`);
      await loadContacts();
    } else {
      onNotify("Failed to update message status.", "error");
    }
  };

  const handleSaveNotes = async (id: string) => {
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/contacts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNotes: notesDraft[id] ?? "" }),
      });
      if (res.ok) {
        onNotify("Private note saved.");
        await loadContacts();
      } else {
        onNotify("Failed to save note.", "error");
      }
    } finally {
      setSavingNote(false);
    }
  };

  const confirmDelete = (row: ContactRow) => {
    onRequestConfirm({
      title: "Delete Contact Message",
      message: `Delete the message from "${row.name}"? This action cannot be undone.`,
      confirmText: "Delete",
      onConfirm: async () => {
        const res = await fetch(`/api/admin/contacts/${row.id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          onNotify("Message deleted.");
          setActiveContactId((prev) => (prev === row.id ? null : prev));
          await loadContacts();
        } else {
          onNotify("Failed to delete message.", "error");
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0b1130] md:text-3xl">
            View Inquiries
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review portfolio messages, track status changes, and respond faster.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadContacts(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4c1ae4] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3f14c4] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-700">Filter:</span>
          {(["ALL", ...STATUS_OPTIONS] as const).map((status) => {
            const active = filter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setFilter(status);
                  setCurrentPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#4c1ae4] text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {formatStatusLabel(status)}
                {status === "UNREAD" && unreadCount > 0
                  ? ` (${unreadCount})`
                  : ""}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by name, email, or message..."
          className={`${ADMIN_INPUT_CLASS} min-w-[220px] flex-1`}
        />
      </div>

      {/* Table Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <p className="py-14 text-center text-sm text-slate-500">
            No inquiries found.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Name
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Email
                    </th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Message
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSortChange("createdAt")}
                      className="cursor-pointer px-6 py-3.5 text-left text-xs font-semibold tracking-wider text-slate-700 uppercase hover:bg-slate-100"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        Date
                        <span className="text-[10px] text-slate-400">
                          {sortBy === "createdAt"
                            ? sortOrder === "asc"
                              ? "ASC"
                              : "DESC"
                            : "<>"}
                        </span>
                      </span>
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSortChange("status")}
                      className="cursor-pointer px-6 py-3.5 text-left text-xs font-semibold tracking-wider text-slate-700 uppercase hover:bg-slate-100"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        Status
                        <span className="text-[10px] text-slate-400">
                          {sortBy === "status"
                            ? sortOrder === "asc"
                              ? "ASC"
                              : "DESC"
                            : "<>"}
                        </span>
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-900">
                  {pageItems.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setActiveContactId(c.id)}
                      className="cursor-pointer transition-colors hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm whitespace-nowrap">
                        <span
                          className={
                            c.status === "UNREAD"
                              ? "font-bold text-[#0b1130]"
                              : "font-medium text-slate-800"
                          }
                        >
                          {c.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap text-slate-600">
                        {c.email}
                      </td>
                      <td className="max-w-xs truncate px-6 py-4 text-sm text-slate-500">
                        {c.message}
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap text-slate-500">
                        {new Date(c.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(c.status)}`}
                        >
                          {formatStatusLabel(c.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-600">
                Showing {startDisplay} to {endDisplay} of{" "}
                {filteredAndSorted.length} inquiries
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-xs font-medium text-slate-600">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage >= totalPages}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Contact Detail Modal */}
      <AnimatePresence>
        {activeContact && (
          <motion.div
            ref={modalOverlayRef}
            onClick={(e) => {
              if (e.target === modalOverlayRef.current)
                setActiveContactId(null);
            }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="inquiry-modal-title"
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2
                      id="inquiry-modal-title"
                      className="text-lg font-bold text-[#0b1130]"
                    >
                      {activeContact.name}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(activeContact.status)}`}
                    >
                      {formatStatusLabel(activeContact.status)}
                    </span>
                  </div>
                  <a
                    href={`mailto:${activeContact.email}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#4c1ae4] hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {activeContact.email}
                  </a>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {new Date(activeContact.createdAt).toLocaleString()}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveContactId(null)}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                    {activeContact.message}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-status-select"
                      className={ADMIN_LABEL_CLASS}
                    >
                      Update Status
                    </label>
                    <select
                      id="modal-status-select"
                      value={activeContact.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          activeContact.id,
                          e.target.value as ContactStatus,
                        )
                      }
                      className={ADMIN_INPUT_CLASS}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {formatStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="modal-admin-note" className={ADMIN_LABEL_CLASS}>
                    Private Admin Notes
                  </label>
                  <textarea
                    id="modal-admin-note"
                    rows={3}
                    value={notesDraft[activeContact.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [activeContact.id]: e.target.value,
                      }))
                    }
                    placeholder="Add a follow-up reminder or private note..."
                    className={`${ADMIN_INPUT_CLASS} resize-y`}
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <button
                  type="button"
                  onClick={() => confirmDelete(activeContact)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveContactId(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={savingNote}
                    onClick={() => void handleSaveNotes(activeContact.id)}
                    className={ADMIN_BTN_PRIMARY}
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingNote ? "Saving..." : "Save Note"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
