"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Bell, Crown, LogOut, Menu, Search } from "lucide-react";

interface TopHeaderProps {
  onOpenMobileMenu?: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
}

export function TopHeader({
  onOpenMobileMenu,
  searchQuery = "",
  onSearchChange,
}: TopHeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-[#EFE8F6] bg-white/85 px-4 backdrop-blur-sm sm:px-6 lg:px-7">
      {/* Left: Mobile Menu + Super Admin Title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl border border-[#E9DFF2] bg-white p-2 text-[#4B3966] hover:bg-[#F7F1FC] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF3F8]">
            <Crown
              className="h-5 w-5 text-[#D9468F]"
              fill="#FBCFE8"
              strokeWidth={1.8}
            />
          </div>
          <div className="leading-tight">
            <h2 className="text-[15px] font-bold text-[#1E1633]">
              Super Admin
            </h2>
            <p className="text-[11px] font-medium text-[#7B6F8E]">
              Platform Administration
            </p>
          </div>
        </div>
      </div>

      {/* Right: Search + Notifications + Profile */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Search Input */}
        <div className="relative hidden w-64 sm:block md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B6F8E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search organizations, users, reports..."
            className="h-9 w-full rounded-full border border-[#E8E0F0] bg-[#FAF8FC] pr-4 pl-9 text-[12.5px] text-[#2B2040] placeholder-[#8E82A1] transition-colors focus:border-[#A855F7] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#3D2E54] transition-colors hover:bg-[#F4ECF9]"
          aria-label="Notifications"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.9} />
          <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-white" />
        </button>

        {/* User Profile Pill + Logout */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#7E1F86] to-[#64166B] text-[12px] font-bold text-white shadow-sm">
              SA
            </span>
            <span className="hidden text-[13px] font-semibold text-[#231738] sm:inline">
              Super Admin
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out of Super Admin"
            className="inline-flex items-center gap-1 rounded-xl border border-[#E8E0F0] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#5A155D] hover:bg-[#FAF5FF]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

