// src/components/admin/AdminSidebar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileText,
  Film,
  Home,
  Inbox,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import type { AdminTabId } from "./AdminTopNav";

interface NavItem {
  id: AdminTabId;
  name: string;
  icon: LucideIcon;
  badge?: number;
}

interface AdminSidebarProps {
  adminEmail: string;
  profilePhotoUrl?: string | null;
  activeTab: AdminTabId;
  unreadCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTab: (tab: AdminTabId) => void;
  onSignOut: () => void;
}

export default function AdminSidebar({
  adminEmail,
  profilePhotoUrl,
  activeTab,
  unreadCount,
  isMobileOpen,
  onCloseMobile,
  onSelectTab,
  onSignOut,
}: AdminSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(profilePhotoUrl && !imgFailed);

  const navItems: NavItem[] = [
    { id: "overview", name: "Dashboard", icon: Home },
    { id: "resumes", name: "Resumes & Profile", icon: FileText },
    { id: "media", name: "Media Library", icon: Film },
    {
      id: "contacts",
      name: "Contact Inbox",
      icon: Inbox,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const userInitial = adminEmail.charAt(0).toUpperCase() || "A";
  const displayName = adminEmail.split("@")[0] || "Admin";

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-x-0 top-[70px] bottom-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-[70px] bottom-0 left-0 z-40 flex h-auto shrink-0 transform flex-col border-r border-white/10 bg-[#0b1130] text-white shadow-2xl transition-all duration-300 ease-in-out lg:static lg:top-0 lg:h-full lg:shadow-none ${
          isCollapsed ? "w-20" : "w-64"
        } ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-full flex-col px-4 pb-4">
          {/* Profile Section — aligns with 70px topbar; click avatar to collapse/expand */}
          <div
            className={`mb-3 flex h-[70px] shrink-0 items-center border-b border-white/10 transition-all duration-300 ${
              isCollapsed ? "pl-1" : "pl-2"
            }`}
          >
            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              title={isCollapsed ? "Click to Expand" : "Click to Collapse"}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#4c1ae4] font-bold text-white ring-2 ring-[#818cf8] ring-offset-2 ring-offset-[#0b1130] transition-transform select-none hover:scale-105 active:scale-95"
            >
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

            <div
              className={`flex min-w-0 flex-col overflow-hidden transition-all duration-300 ease-in-out ${
                isCollapsed
                  ? "ml-0 max-w-0 opacity-0"
                  : "ml-4 max-w-[180px] opacity-100"
              }`}
            >
              <h2 className="truncate text-base font-bold tracking-wide text-white">
                {displayName}
              </h2>
              <p className="mt-0.5 truncate text-[10px] tracking-wider text-indigo-300 uppercase">
                Admin
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav
            aria-label="Admin navigation"
            className="flex-1 space-y-1.5 overflow-x-hidden overflow-y-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  title={isCollapsed ? item.name : undefined}
                  className={`group flex w-full items-center rounded-lg py-3 transition-all duration-300 ${
                    isCollapsed ? "px-[14px]" : "px-4"
                  } ${
                    isActive
                      ? "bg-[#e0e7ff] font-bold text-[#0b1130] shadow-md"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    size={20}
                    className={`shrink-0 transition-transform duration-300 ${
                      isActive && isCollapsed ? "scale-110" : ""
                    }`}
                  />

                  <span
                    className={`flex min-w-0 flex-1 items-center justify-between overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                      isCollapsed
                        ? "ml-0 max-w-0 opacity-0"
                        : "ml-3 max-w-[180px] opacity-100"
                    }`}
                  >
                    <span className="truncate text-sm">{item.name}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          isActive
                            ? "bg-[#0b1130] text-white"
                            : "bg-[#4c1ae4] text-white"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Footer Links */}
          <div className="mt-auto shrink-0 space-y-1 border-t border-white/10 pt-3">
            <Link
              href="/"
              title={isCollapsed ? "View Portfolio" : undefined}
              className={`flex w-full items-center rounded-lg py-2.5 text-indigo-200/80 transition-all duration-300 hover:bg-white/10 hover:text-white ${
                isCollapsed ? "px-[14px]" : "px-4"
              }`}
            >
              <ExternalLink size={18} className="shrink-0" />
              <span
                className={`overflow-hidden text-sm whitespace-nowrap transition-all duration-300 ease-in-out ${
                  isCollapsed
                    ? "ml-0 max-w-0 opacity-0"
                    : "ml-3 max-w-[180px] opacity-100"
                }`}
              >
                View Portfolio
              </span>
            </Link>

            <button
              type="button"
              onClick={onSignOut}
              title={isCollapsed ? "Sign Out" : undefined}
              className={`flex w-full items-center rounded-lg py-2.5 text-red-300 transition-all duration-300 hover:bg-red-900/25 hover:text-red-100 ${
                isCollapsed ? "px-[14px]" : "px-4"
              }`}
            >
              <LogOut size={18} className="shrink-0" />
              <span
                className={`overflow-hidden text-sm whitespace-nowrap transition-all duration-300 ease-in-out ${
                  isCollapsed
                    ? "ml-0 max-w-0 opacity-0"
                    : "ml-3 max-w-[180px] opacity-100"
                }`}
              >
                Sign Out
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
