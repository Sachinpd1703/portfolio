// src/components/admin/AdminDashboard.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AdminTopNav, { type AdminTabId } from "./AdminTopNav";
import AdminSidebar from "./AdminSidebar";
import ConfirmDialog from "./ConfirmDialog";
import {
  ToastStack,
  type ConfirmRequest,
  type ToastMessage,
  type ToastType,
} from "./AdminPrimitives";
import OverviewTab from "./OverviewTab";
import ResumesTab from "./ResumesTab";
import MediaTab from "./MediaTab";
import ContactsTab from "./ContactsTab";

export default function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null,
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(
    null,
  );
  const [confirmLoading, setConfirmLoading] = useState(false);

  const nextToastIdRef = useRef(1);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (text: string, type: ToastType = "success") => {
      const id = nextToastIdRef.current++;
      setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
      const timer = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        timersRef.current.delete(id);
      }, 3500);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/contacts?status=UNREAD")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { contacts?: unknown[] };
        if (active && Array.isArray(data.contacts)) {
          setUnreadCount(data.contacts.length);
        }
      })
      .catch(() => {
        // Ignore silent badge fetch error
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as {
          media?: { slot: string | null; url: string }[];
        };
        if (!active || !Array.isArray(data.media)) return;
        const photo = data.media.find((m) => m.slot === "profile_photo");
        if (photo) {
          setProfilePhotoUrl(photo.url);
        }
      })
      .catch(() => {
        // Ignore silent avatar fetch error
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleRequestConfirm = useCallback((req: ConfirmRequest) => {
    setConfirmRequest(req);
  }, []);

  const handleConfirmAction = async () => {
    if (!confirmRequest) return;
    setConfirmLoading(true);
    try {
      await confirmRequest.onConfirm();
    } finally {
      setConfirmLoading(false);
      setConfirmRequest(null);
    }
  };

  const handleOpenContact = useCallback((id: string) => {
    setSelectedContactId(id);
    setActiveTab("contacts");
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f6f7fb] text-slate-900">
      <AdminSidebar
        adminEmail={adminEmail}
        profilePhotoUrl={profilePhotoUrl}
        activeTab={activeTab}
        unreadCount={unreadCount}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectTab={setActiveTab}
        onSignOut={() => void handleLogout()}
      />

      <div className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopNav
          adminEmail={adminEmail}
          profilePhotoUrl={profilePhotoUrl}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
          onSignOut={() => void handleLogout()}
        />

        <main className="relative flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8">
            <div className="mx-auto max-w-7xl space-y-6">
              {activeTab === "overview" && (
                <OverviewTab
                  adminEmail={adminEmail}
                  onNavigate={setActiveTab}
                  onOpenContact={handleOpenContact}
                  onUnreadCountChange={setUnreadCount}
                  onNotify={notify}
                />
              )}
              {activeTab === "resumes" && (
                <ResumesTab
                  adminEmail={adminEmail}
                  profilePhotoUrl={profilePhotoUrl}
                  onProfilePhotoChange={setProfilePhotoUrl}
                  onNotify={notify}
                  onRequestConfirm={handleRequestConfirm}
                />
              )}
              {activeTab === "media" && (
                <MediaTab
                  onNotify={notify}
                  onRequestConfirm={handleRequestConfirm}
                  onProfilePhotoChange={setProfilePhotoUrl}
                />
              )}
              {activeTab === "contacts" && (
                <ContactsTab
                  onNotify={notify}
                  onUnreadCountChange={setUnreadCount}
                  onRequestConfirm={handleRequestConfirm}
                  initialSelectedId={selectedContactId}
                  onClearInitialSelected={() => setSelectedContactId(null)}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmRequest)}
        title={confirmRequest?.title}
        message={confirmRequest?.message ?? ""}
        confirmText={confirmRequest?.confirmText ?? "Delete"}
        isLoading={confirmLoading}
        loadingText="Deleting..."
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => {
          if (!confirmLoading) setConfirmRequest(null);
        }}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
