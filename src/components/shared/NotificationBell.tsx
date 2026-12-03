"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Bell, CheckCheck, Sparkles, Volume2, VolumeX, X } from "lucide-react";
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

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

function playNotificationChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    // Crisp two-tone notification chime (A5 -> D6)
    playTone(880, 0, 0.16, 0.18);
    playTone(1174.66, 0.11, 0.24, 0.2);
  } catch {
    // Ignore autoplay blocks before first user gesture
  }
}

export function NotificationBell({
  orgId,
  role,
  onNavigate,
}: NotificationBellProps) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<AppNotification | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number }>({
    top: 64,
    right: 20,
  });

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Unlock Web Audio on first user interaction anywhere in the dashboard
  useEffect(() => {
    const unlock = () => {
      getAudioContext();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current || typeof window === "undefined") return;
    const rect = buttonRef.current.getBoundingClientRect();
    setDropdownPos({
      top: Math.round(rect.bottom + 10),
      right: Math.max(12, Math.round(window.innerWidth - rect.right)),
    });
  }, []);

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
              if (soundEnabledRef.current) {
                playNotificationChime();
              }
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

  // Keep dropdown anchored & close on outside click
  useEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handler);
    };
  }, [open, updatePosition]);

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

  const portalDropdown =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "fixed",
              top: dropdownPos.top,
              right: dropdownPos.right,
              zIndex: 9999,
            }}
            className="w-[min(24rem,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#DFCFEA] bg-white shadow-[0_20px_50px_rgba(30,22,51,0.22)]"
          >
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
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    if (next) playNotificationChime();
                  }}
                  title={soundEnabled ? "Mute notification sound" : "Enable notification sound"}
                  className="rounded-lg p-1 text-[#6E6182] transition-colors hover:bg-[#EFE4F7] hover:text-[#7E22CE]"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                </button>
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
                      !n.is_read ? "bg-[#FCF9FF]" : "bg-white"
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
          </div>,
          document.body
        )
      : null;

  const portalToast =
    toast && typeof document !== "undefined"
      ? createPortal(
          <div
            style={{
              position: "fixed",
              top: 80,
              right: 20,
              zIndex: 9999,
            }}
            className="w-[min(24rem,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#D8B4FE] bg-white shadow-[0_20px_50px_rgba(90,21,93,0.24)]"
          >
            <div className="flex items-center justify-between border-b border-[#F3E8FF] bg-gradient-to-r from-[#FAF5FF] to-[#FFF1F9] px-4 py-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#7E22CE]">
                <Sparkles className="h-3.5 w-3.5" /> New Notification
              </span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="rounded-lg p-1 text-[#7C718D] hover:bg-[#EFE4F7]"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleClickNotification(toast)}
              className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-[#FCF9FF]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#5A155D] to-[#9333EA] text-white shadow-xs">
                <Bell className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-extrabold text-[#1E1633] leading-snug">
                  {toast.title}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-[#5E5272]">
                  {toast.message}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-bold text-[#7E22CE]">
                  Click to open module <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => {
            getAudioContext();
            updatePosition();
            setOpen((v) => !v);
          }}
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
      </div>
      {portalDropdown}
      {portalToast}
    </>
  );
}
