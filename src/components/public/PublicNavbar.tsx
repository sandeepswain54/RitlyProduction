"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";

interface PublicNavbarProps {
  activePath?: "home" | "services" | "about" | "resources" | "contact";
}

export function PublicNavbar({ activePath = "home" }: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { id: "home", label: "Home", href: "/#home" },
    { id: "services", label: "Services", href: "/#services", hasArrow: true },
    { id: "about", label: "About", href: "/#about" },
    { id: "resources", label: "Resources", href: "/#resources" },
    { id: "contact", label: "Contact", href: "/#contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#EFE7F5] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 36 42"
            className="h-8 w-8 drop-shadow-sm"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="pubDroplet"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="55%" stopColor="#C026D3" />
                <stop offset="100%" stopColor="#701A75" />
              </linearGradient>
            </defs>
            <path
              d="M18 2C18 2 4 17.5 4 26.5C4 34.2 10.27 40 18 40C25.73 40 32 34.2 32 26.5C32 17.5 18 2 18 2Z"
              fill="url(#pubDroplet)"
            />
          </svg>
          <div className="leading-tight">
            <span className="block text-[18px] font-bold tracking-tight text-[#231538]">
              RitlyProduction
            </span>
            <span className="block text-[10.5px] font-medium text-[#7C718D]">
              Menstrual Health Management
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => {
            const isActive = activePath === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`inline-flex items-center gap-1 text-[13.5px] transition-colors ${
                  isActive
                    ? "border-b-2 border-[#7E22CE] pb-1 font-semibold text-[#5A155D]"
                    : "font-medium text-[#463A59] hover:text-[#7E22CE]"
                }`}
              >
                <span>{item.label}</span>
                {item.hasArrow && <ChevronDown className="h-3.5 w-3.5" />}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/register"
            className="rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[13px] font-semibold text-[#3C2B54] transition-colors hover:border-[#A855F7] hover:bg-[#FAF5FF]"
          >
            Register
          </Link>
          <Link
            href="/signin"
            className="rounded-xl bg-gradient-to-r from-[#5F1660] via-[#751E78] to-[#8C2890] px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
          >
            Sign In
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-[#E7DCF2] p-2 text-[#463A59] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#EFE7F5] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-[14px] font-medium text-[#3C2B54]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-3 border-t border-[#F2ECF7] pt-3">
              <Link
                href="/register"
                className="flex-1 rounded-xl border border-[#DFD2EC] py-2 text-center text-[13px] font-semibold text-[#3C2B54]"
              >
                Register
              </Link>
              <Link
                href="/signin"
                className="flex-1 rounded-xl bg-gradient-to-r from-[#5F1660] to-[#8C2890] py-2 text-center text-[13px] font-semibold text-white"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

