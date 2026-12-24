// src/components/admin/OverviewTab.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, FileText, Film, Inbox, RefreshCw } from "lucide-react";
import { MEDIA_SLOTS } from "@/lib/portfolioDefaults";
import type { AdminTabId } from "./AdminTopNav";
import type { ToastType } from "./AdminPrimitives";
import StatCard from "./StatCard";

type ContactStatus = "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";

interface ResumeSummary {
  id: string;
  versionLabel: string;
  isActive: boolean;
}

interface MediaSummary {
  id: string;
  slot: string | null;
}

interface ContactSummary {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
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

export default function OverviewTab({
  adminEmail,
  onNavigate,
  onOpenContact,
  onUnreadCountChange,
  onNotify,
}: {
  adminEmail: string;
  onNavigate: (tab: AdminTabId) => void;
  onOpenContact: (id: string) => void;
  onUnreadCountChange: (count: number) => void;
  onNotify: (text: string, type?: ToastType) => void;
}) {
  const [resumes, setResumes] = useState<ResumeSummary[]>([]);
  const [media, setMedia] = useState<MediaSummary[]>([]);
  const [contacts, setContacts] = useState<ContactSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOverview = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const [resumesRes, mediaRes, contactsRes] = await Promise.all([
          fetch("/api/admin/resumes"),
          fetch("/api/admin/media"),
          fetch("/api/admin/contacts"),
        ]);

        if (resumesRes.ok) {
          const data = (await resumesRes.json()) as {
            resumes: ResumeSummary[];
          };
          setResumes(data.resumes);
        }
        if (mediaRes.ok) {
          const data = (await mediaRes.json()) as { media: MediaSummary[] };
          setMedia(data.media);
        }
        if (contactsRes.ok) {
          const data = (await contactsRes.json()) as {
            contacts: ContactSummary[];
          };
          setContacts(data.contacts);
          onUnreadCountChange(
            data.contacts.filter((c) => c.status === "UNREAD").length,
          );
        }
      } catch {
        onNotify("Failed to load overview metrics.", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [onNotify, onUnreadCountChange],
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/resumes"),
      fetch("/api/admin/media"),
      fetch("/api/admin/contacts"),
    ])
      .then(async ([resumesRes, mediaRes, contactsRes]) => {
        if (!active) return;
        if (resumesRes.ok) {
          const data = (await resumesRes.json()) as {
            resumes: ResumeSummary[];
          };
          if (active) setResumes(data.resumes);
        }
        if (mediaRes.ok) {
          const data = (await mediaRes.json()) as { media: MediaSummary[] };
          if (active) setMedia(data.media);
        }
        if (contactsRes.ok) {
          const data = (await contactsRes.json()) as {
            contacts: ContactSummary[];
          };
          if (active) {
            setContacts(data.contacts);
            onUnreadCountChange(
              data.contacts.filter((c) => c.status === "UNREAD").length,
            );
          }
        }
      })
      .catch(() => {
        if (active) onNotify("Failed to load overview metrics.", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNotify, onUnreadCountChange]);

  const activeResume = resumes.find((r) => r.isActive);
  const filledSlots = MEDIA_SLOTS.filter((slot) =>
    media.some((m) => m.slot === slot.key),
  ).length;
  const unreadCount = contacts.filter((c) => c.status === "UNREAD").length;
  const recentContacts = contacts.slice(0, 5);
  const displayName = adminEmail.split("@")[0] || "Admin";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#0b1130] md:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back, {displayName}. Here is what&apos;s happening on your
            portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOverview(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#4c1ae4] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#3f14c4] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Metrics Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <StatCard
            label="Active Resume"
            value={activeResume ? activeResume.versionLabel : "Default"}
            sub={
              resumes.length === 0
                ? "Using /Sachin_Prasad.pdf"
                : `${resumes.length} uploaded ${resumes.length === 1 ? "version" : "versions"}`
            }
            icon={FileText}
            onClick={() => onNavigate("resumes")}
          />

          <StatCard
            label="Media Slots"
            value={`${filledSlots} / ${MEDIA_SLOTS.length}`}
            sub={`${media.length} total ${media.length === 1 ? "asset" : "assets"} in library`}
            icon={Film}
            onClick={() => onNavigate("media")}
          />

          <StatCard
            label="Unread Messages"
            value={unreadCount}
            sub={`${contacts.length} total contact ${contacts.length === 1 ? "submission" : "submissions"}`}
            icon={Inbox}
            onClick={() => onNavigate("contacts")}
          />
        </div>
      )}

      {/* Recent Messages Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h2 className="text-base font-semibold text-[#0b1130]">
            Recent Contact Messages
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("contacts")}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4c1ae4] transition hover:text-[#3f14c4]"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : recentContacts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              No contact messages yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {recentContacts.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onOpenContact(c.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-sm font-semibold whitespace-nowrap text-[#0b1130]">
                      {c.name}
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap text-slate-600">
                      {c.email}
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap text-slate-500">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(c.status)}`}
                      >
                        {c.status.charAt(0) + c.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
