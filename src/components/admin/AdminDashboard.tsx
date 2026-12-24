// src/components/admin/AdminDashboard.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Film, Inbox, LogOut, ExternalLink } from "lucide-react";
import ResumesTab from "./ResumesTab";
import MediaTab from "./MediaTab";
import ContactsTab from "./ContactsTab";

type TabId = "resumes" | "media" | "contacts";

export default function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("resumes");

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const tabs: { id: TabId; label: string; icon: typeof FileText }[] = [
    { id: "resumes", label: "Resumes & Profile", icon: FileText },
    { id: "media", label: "Media & Intro Video", icon: Film },
    { id: "contacts", label: "Contact Inbox", icon: Inbox },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.25em] text-cyan-400 uppercase">
              Portfolio Admin
            </p>
            <h1 className="text-xl font-bold text-white">Control Center</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-400 sm:inline">
              {adminEmail}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-6xl gap-2 px-6 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {activeTab === "resumes" && <ResumesTab />}
        {activeTab === "media" && <MediaTab />}
        {activeTab === "contacts" && <ContactsTab />}
      </main>
    </div>
  );
}
