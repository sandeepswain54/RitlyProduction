"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Bell, CheckCheck, Sparkles, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface AppNotification {
  id: string;
  recipient_org_id: string | null;
  recipient_role: string;
  title: string;
  message: string;
  target_tab: string;
  actor_name: string;
  is_read: boolean;
  created_at: string;
}

interface NotificationBellProps {
  orgId?: string;
  role: string;
  onNavigate: (tab: string) => void;
}

export function NotificationBell({
  orgId,
  role,
  onNavigate,
}: NotificationBellProps) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<AppNotification | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const json = await res.json();
        setItems(json.notifications ?? []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await loadNotifications();
    })();

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel(`notifications-${orgId || role}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications" },
          (payload) => {
            const incoming = payload.new as AppNotification;
            const matchesAdmin =
              role === "Super Admin" && incoming.recipient_role === "Super Admin";
            const matchesOrg =
              role !== "Super Admin" &&
              (incoming.recipient_org_id === orgId ||
                (!incoming.recipient_org_id && incoming.recipient_role === role));

            if (matchesAdmin || matchesOrg) {
              setItems((prev) => [incoming, ...prev.slice(0, 29)]);
              setToast(incoming);
              setTimeout(() => {
                setToast((curr) => (curr?.id === incoming.id ? null : curr));
              }, 7000);
            }
          }
        )
        .subscribe();
    } catch {
      // ignore if realtime unavailable
    }

    return () => {
      if (channel) {
        try {
          const supabase = createClient();
          supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [orgId, role, loadNotifications]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const unreadCount = items.filter((n) => !n.is_read).length;

  const handleClickNotification = async (n: AppNotification) => {
    setItems((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item))
    );
    setOpen(false);
    setToast(null);
    onNavigate(n.target_tab);
    void fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: n.id }),
      keepalive: true,
    });
  };

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    void fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
      keepalive: true,
    });
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#3D2E54] transition-colors hover:bg-[#F4ECF9]"
          aria-label="Notifications"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.9} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white ring-2 ring-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#EAE0F2] bg-white shadow-xl sm:w-96">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] bg-[#FAF8FC] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-[13.5px] font-bold text-[#1E1633]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#7E22CE]">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#7E22CE] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y divide-[#F4EEF9] overflow-y-auto">
              {items.length === 0 ? (
                <div className="py-10 text-center text-[12.5px] text-[#7C718D]">
                  No notifications yet. Updates from other dashboards appear here in real time.
                </div>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => void handleClickNotification(n)}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF5FF] ${
                      !n.is_read ? "bg-[#FCF9FF]" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {!n.is_read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#7E22CE]" />
                        )}
                        <p className="truncate text-[12.5px] font-bold text-[#1E1633]">
                          {n.title}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[11.5px] leading-snug text-[#5E5272]">
                        {n.message}
                      </p>
                      <p className="mt-1 text-[10.5px] font-medium text-[#8A7D9E]">
                        {new Date(n.created_at).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        • Click to open
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#7E22CE]" />
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Live Bottom-Right Toast Popup */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 w-80 overflow-hidden rounded-2xl border border-[#D8B4FE] bg-white p-4 shadow-2xl transition-all duration-300 sm:w-96">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleClickNotification(toast)}
              className="flex flex-1 items-start gap-2.5 text-left"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5A155D] to-[#9333EA] text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-[#1E1633]">
                  {toast.title}
                </p>
                <p className="mt-0.5 text-[12px] text-[#5E5272]">
                  {toast.message}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#7E22CE]">
                  Click to open module <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-lg p-1 text-[#7C718D] hover:bg-[#F4EEF9]"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

