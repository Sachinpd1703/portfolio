// src/components/admin/ContactsTab.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, Save, Trash2 } from "lucide-react";

type ContactStatus = "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";

interface ContactRow {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  adminNotes: string;
  createdAt: string;
}

const STATUS_OPTIONS: ContactStatus[] = [
  "UNREAD",
  "READ",
  "REPLIED",
  "ARCHIVED",
];

export default function ContactsTab() {
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [filter, setFilter] = useState<"ALL" | ContactStatus>("ALL");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  const loadContacts = useCallback(async () => {
    try {
      const query = filter === "ALL" ? "" : `?status=${filter}`;
      const res = await fetch(`/api/admin/contacts${query}`);
      if (res.ok) {
        const data = (await res.json()) as { contacts: ContactRow[] };
        setContacts(data.contacts);
        const drafts: Record<string, string> = {};
        for (const c of data.contacts) {
          drafts[c.id] = c.adminNotes;
        }
        setNotesDraft(drafts);
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const handleStatusChange = async (id: string, status: ContactStatus) => {
    const res = await fetch(`/api/admin/contacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setStatusMsg(`Marked as ${status}.`);
      await loadContacts();
    }
  };

  const handleSaveNotes = async (id: string) => {
    const res = await fetch(`/api/admin/contacts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNotes: notesDraft[id] ?? "" }),
    });
    if (res.ok) {
      setStatusMsg("Notes saved.");
      await loadContacts();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/contacts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg("Message deleted.");
      await loadContacts();
    }
  };

  const unreadCount = contacts.filter((c) => c.status === "UNREAD").length;

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(["ALL", ...STATUS_OPTIONS] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setLoading(true);
                setFilter(item);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === item
                  ? "bg-cyan-500 text-slate-950"
                  : "border border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/10"
              }`}
            >
              {item}
              {item === "UNREAD" && unreadCount > 0 ? ` (${unreadCount})` : ""}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading messages...</p>
      ) : contacts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-8 text-center text-sm text-slate-400">
          No contact form submissions found.
        </div>
      ) : (
        <div className="space-y-4">
          {contacts.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-semibold text-white">
                      {c.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.status === "UNREAD"
                          ? "bg-cyan-500/20 text-cyan-300"
                          : c.status === "REPLIED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <a
                    href={`mailto:${c.email}`}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {c.email}
                  </a>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(c.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={c.status}
                    onChange={(e) =>
                      void handleStatusChange(
                        c.id,
                        e.target.value as ContactStatus,
                      )
                    }
                    className="rounded-lg border border-white/10 bg-slate-950 px-3 py-1.5 text-xs text-white focus:border-cyan-400/50 focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void handleDelete(c.id)}
                    aria-label="Delete submission"
                    className="rounded-lg border border-rose-500/30 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-wrap rounded-xl border border-white/5 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200">
                {c.message}
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={notesDraft[c.id] ?? ""}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({
                      ...prev,
                      [c.id]: e.target.value,
                    }))
                  }
                  placeholder="Add private admin note..."
                  className="flex-1 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2 text-xs text-white focus:border-cyan-400/50 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveNotes(c.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
