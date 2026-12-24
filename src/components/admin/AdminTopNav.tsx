// src/components/admin/AdminTopNav.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  FileText,
  Film,
  Home,
  Inbox,
  LogOut,
  Menu,
} from "lucide-react";

export type AdminTabId = "overview" | "resumes" | "media" | "contacts";

interface AdminTopNavProps {
  adminEmail: string;
  profilePhotoUrl?: string | null;
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  onToggleMobileSidebar: () => void;
  onSignOut: () => void;
}

export default function AdminTopNav({
  adminEmail,
  profilePhotoUrl,
  activeTab,
  onSelectTab,
  onToggleMobileSidebar,
  onSignOut,
}: AdminTopNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userInitial = adminEmail.charAt(0).toUpperCase() || "A";
  const showPhoto = Boolean(profilePhotoUrl && !imgFailed);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const quickLinks: { id: AdminTabId; label: string; icon: typeof Home }[] = [
    { id: "overview", label: "Overview", icon: Home },
    { id: "resumes", label: "Resumes & Profile", icon: FileText },
    { id: "media", label: "Media Library", icon: Film },
    { id: "contacts", label: "Contact Inbox", icon: Inbox },
  ];

  return (
    <header className="relative z-40 flex h-[70px] w-full shrink-0 items-center justify-between border-b border-white/10 bg-[#0b1130] px-4 shadow-sm md:px-6 lg:justify-end">
      <button
        type="button"
        onClick={onToggleMobileSidebar}
        aria-label="Open navigation menu"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-indigo-100 transition hover:bg-white/10 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Profile Avatar Dropdown */}
      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-indigo-400/40 bg-[#1a245a] text-sm font-bold text-indigo-100 ring-2 ring-[#818cf8] ring-offset-2 ring-offset-[#0b1130] transition-transform hover:scale-105 active:scale-95"
        >
          <span className="sr-only">Open user menu</span>
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={profilePhotoUrl}
              src={profilePhotoUrl ?? ""}
              alt="Admin profile"
              onError={() => setImgFailed(true)}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            userInitial
          )}
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, scale: 0.95, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              className="absolute right-0 mt-3 w-60 origin-top-right rounded-xl border border-indigo-400/20 bg-[#0f1742]/95 py-2 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl"
            >
              <div className="mb-1 border-b border-white/10 px-4 py-2.5">
                <p className="text-[10px] tracking-wider text-indigo-300/70 uppercase">
                  Signed in as
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-white">
                  {adminEmail}
                </p>
                <p className="text-[10px] tracking-wider text-indigo-300/60 uppercase">
                  Admin
                </p>
              </div>

              <div className="space-y-0.5 px-1.5 py-1">
                {quickLinks.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectTab(item.id);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center rounded-lg px-3 py-2 text-sm transition-colors ${
                        active
                          ? "bg-[#e0e7ff] font-semibold text-[#0b1130]"
                          : "text-indigo-100 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="mr-2.5 h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}

                <Link
                  href="/"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-sm text-indigo-100 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <ExternalLink className="mr-2.5 h-4 w-4" />
                  View Portfolio
                </Link>
              </div>

              <div className="mt-1 border-t border-white/10 px-1.5 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="flex w-full items-center rounded-lg px-3 py-2 text-sm text-red-300 transition-colors hover:bg-red-500/20 hover:text-red-200"
                >
                  <LogOut className="mr-2.5 h-4 w-4" />
                  Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
