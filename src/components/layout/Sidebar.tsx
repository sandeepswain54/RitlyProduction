"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Building2,
  ChevronDown,
  FileText,
  Home,
  Layers,
  Monitor,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { SIDEBAR_NAV_ITEMS } from "@/data/dashboard.mock";
import type { NavItem } from "@/types/dashboard";

interface SidebarProps {
  activeItemId?: string;
  onSelectNav?: (id: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function renderNavIcon(icon: NavItem["icon"], isActive: boolean) {
  const cls = `h-[18px] w-[18px] shrink-0 ${
    isActive ? "text-white" : "text-[#4B3F60]"
  }`;

  switch (icon) {
    case "dashboard":
      return <Home className={cls} strokeWidth={2} />;
    case "organizations":
      return <Building2 className={cls} strokeWidth={1.85} />;
    case "users":
      return <Users className={cls} strokeWidth={1.85} />;
    case "approvals":
      return <ShieldCheck className={cls} strokeWidth={1.85} />;
    case "masterData":
      return <Layers className={cls} strokeWidth={1.85} />;
    case "monitoring":
      return <Monitor className={cls} strokeWidth={1.85} />;
    case "settings":
      return <Settings className={cls} strokeWidth={1.85} />;
    case "reports":
      return <BarChart3 className={cls} strokeWidth={1.85} />;
    case "audit":
      return <FileText className={cls} strokeWidth={1.85} />;
  }
}

export function Sidebar({
  activeItemId = "dashboard",
  onSelectNav,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sidebarContent = (
    <aside className="relative flex h-full w-[252px] shrink-0 flex-col justify-between overflow-hidden border-r border-[#EFE7F5] bg-gradient-to-b from-[#FDFBFF] via-[#FAF4FC] to-[#F7ECF8]">
      {/* Top Section: Brand + Navigation */}
      <div className="relative z-10 flex flex-col">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-5">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ritly-logo.jpg"
              alt="RitlyProduction"
              className="h-9 w-auto rounded-lg object-contain"
            />
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-[#5E4E73] hover:bg-purple-100/60 lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1 px-3" aria-label="Sidebar Navigation">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const isActive = activeItemId === item.id;
            const isExpanded = Boolean(expandedIds[item.id]);

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.hasChildren) {
                      toggleExpand(item.id);
                    } else {
                      onSelectNav?.(item.id);
                      onCloseMobile?.();
                    }
                  }}
                  className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13px] transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-[#5A155D] via-[#6F1D74] to-[#87298B] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(111,29,116,0.45)]"
                      : "font-medium text-[#2E2342] hover:bg-[#F1E6F7]/80 hover:text-[#5A155D]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {renderNavIcon(item.icon, isActive)}
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.hasChildren && (
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isActive ? "text-white/90" : "text-[#6D5D80]"
                      } ${isExpanded ? "rotate-180" : ""}`}
                    />
                  )}
                </button>

                {/* Submenu items */}
                {item.hasChildren && isExpanded && item.children && (
                  <div className="mt-1 ml-7 flex flex-col gap-0.5 border-l border-[#E4D4EE] pl-3">
                    {item.children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => {
                          onSelectNav?.(child.id);
                          onCloseMobile?.();
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors ${
                          activeItemId === child.id
                            ? "bg-[#EFE2F7] font-semibold text-[#5A155D]"
                            : "text-[#5C4E70] hover:bg-[#F5ECF9] hover:text-[#5A155D]"
                        }`}
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Bottom Pastel Illustration */}
      <div className="pointer-events-none relative mt-auto h-44 w-full select-none">
        <div className="absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-[#F8EFFA] to-transparent" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sidebar-illustration.jpg"
          alt=""
          className="h-full w-full object-cover object-top mix-blend-multiply opacity-95"
        />
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block lg:h-screen lg:sticky lg:top-0">
        {sidebarContent}
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

