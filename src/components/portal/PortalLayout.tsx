"use client";

import React, { useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";

export interface PortalNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface PortalLayoutProps {
  org: OrganizationRecord;
  roleBadge: string;
  title: string;
  subtitle: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function PortalLayout({
  org,
  roleBadge,
  title,
  subtitle,
  navItems,
  activeTab,
  onSelectTab,
  onSignOut,
  children,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <aside className="flex h-full w-[252px] shrink-0 flex-col justify-between border-r border-[#EFE7F5] bg-gradient-to-b from-[#FDFBFF] via-[#FAF4FC] to-[#F6ECF8]">
      <div className="p-4">
        {/* Brand */}
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 36 42" className="h-7 w-7" aria-hidden="true">
              <defs>
                <linearGradient id="pDrop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F472B6" />
                  <stop offset="55%" stopColor="#C026D3" />
                  <stop offset="100%" stopColor="#701A75" />
                </linearGradient>
              </defs>
              <path
                d="M18 2C18 2 4 17.5 4 26.5C4 34.2 10.27 40 18 40C25.73 40 32 34.2 32 26.5C32 17.5 18 2 18 2Z"
                fill="url(#pDrop)"
              />
            </svg>
            <div className="leading-tight">
              <p className="text-[15px] font-bold text-[#231538]">RitlyProduction</p>
              <p className="text-[10px] font-medium text-[#7C718D]">
                Menstrual Health Supply Chain
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-[#5E4E73] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Org Identity Pill */}
        <div className="mb-4 rounded-2xl border border-[#EAE0F2] bg-white/90 p-3 shadow-xs">
          <p className="truncate text-[13px] font-bold text-[#1E1633]">
            {org.org_name}
          </p>
          <p className="text-[11px] text-[#6E6182]">{org.org_type}</p>
          <span className="mt-1.5 inline-flex items-center rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
            ✓ {roleBadge}
          </span>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[12.5px] transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#5A155D] via-[#701D75] to-[#8C2890] font-semibold text-white shadow-sm"
                    : "font-medium text-[#34274A] hover:bg-[#EFE4F7]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-white" : "text-[#5B4D70]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Plan Badge */}
      <div className="m-4 rounded-2xl border border-[#E9DCF3] bg-white/85 p-3 text-[11.5px]">
        <p className="font-bold text-[#1E1633]">
          {org.selected_plan || "Subscribed Plan"}
        </p>
        <p className="mt-0.5 text-[#16A34A] font-semibold">
          ● Realtime Supabase Active
        </p>
        <p className="mt-0.5 text-[10.5px] text-[#7C718D]">
          ID: {org.application_id}
        </p>
      </div>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8FC] text-[#1E1633]">
      <div className="hidden lg:block lg:h-screen lg:sticky lg:top-0">
        {sidebar}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebar}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-[#EFE7F5] bg-white/90 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-[#E8DFF2] p-2 text-[#4B3966] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-[16px] font-extrabold text-[#1E1633] sm:text-[18px]">
                {title}
              </h1>
              <p className="text-[11.5px] text-[#6E6182]">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-[#F3E8FF] px-3 py-1 text-[11px] font-semibold text-[#7E22CE] sm:inline-flex">
              {org.district}, {org.state}
            </span>
            <button
              type="button"
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#3D2E54] hover:bg-[#F4ECF9]"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-[#EF4444]" />
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DAF0] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#5A155D] hover:bg-[#FAF5FF]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 space-y-5 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>
    </div>
  );
}

