"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, X } from "lucide-react";

const SERVICES_DROPDOWN = [
  { label: "Platform Services", href: "/#services", desc: "8 core supply & health modules" },
  { label: "Stakeholder Portals", href: "/#portals", desc: "Govt, Company, Institution, Warehouse & Logistics" },
  { label: "Organization Registration", href: "/register", desc: "Onboard your organization in 3 minutes" },
  { label: "Portal Sign In", href: "/signin", desc: "Access your organization workspace" },
];

export function PublicNavbar({ activePath = "home" }: { activePath?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const navLinks = [
    { id: "home", label: "Home", href: "/#home" },
    { id: "about", label: "About", href: "/#about" },
    { id: "resources", label: "Resources", href: "/#resources" },
    { id: "contact", label: "Contact", href: "/#contact" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#EFE7F5]/80 bg-white/85 backdrop-blur-lg transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 transition-transform hover:scale-[1.02]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ritly-logo.jpg"
            alt="RitlyProduction"
            className="h-9 w-auto rounded-lg object-contain"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link
            href="/#home"
            className={`text-[13.5px] transition-colors ${
              activePath === "home"
                ? "border-b-2 border-[#7E22CE] pb-1 font-semibold text-[#5A155D]"
                : "font-medium text-[#463A59] hover:text-[#7E22CE]"
            }`}
          >
            Home
          </Link>

          {/* Working Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#463A59] transition-colors hover:text-[#7E22CE]"
            >
              <span>Services</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  servicesOpen ? "rotate-180 text-[#7E22CE]" : ""
                }`}
              />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full pt-2">
                <div className="w-72 rounded-2xl border border-[#EFE7F5] bg-white p-2 shadow-xl animate-fade-up">
                  {SERVICES_DROPDOWN.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setServicesOpen(false)}
                      className="block rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#FAF5FF]"
                    >
                      <p className="text-[13px] font-bold text-[#25153A]">{item.label}</p>
                      <p className="text-[11.5px] text-[#6E6182]">{item.desc}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {navLinks.slice(1).map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={`text-[13.5px] transition-colors ${
                activePath === item.id
                  ? "border-b-2 border-[#7E22CE] pb-1 font-semibold text-[#5A155D]"
                  : "font-medium text-[#463A59] hover:text-[#7E22CE]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/register"
            className="rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[13px] font-semibold text-[#3C2B54] transition-all hover:-translate-y-0.5 hover:border-[#A855F7] hover:bg-[#FAF5FF]"
          >
            Register
          </Link>
          <Link
            href="/signin"
            className="rounded-xl bg-gradient-to-r from-[#5F1660] via-[#751E78] to-[#EC4899] px-5 py-2 text-[13px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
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
        <div className="border-t border-[#EFE7F5] bg-white px-4 py-4 md:hidden animate-fade-up">
          <div className="flex flex-col gap-3">
            <Link href="/#home" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              Home
            </Link>
            <Link href="/#services" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              Services
            </Link>
            <Link href="/#portals" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              Stakeholder Portals
            </Link>
            <Link href="/#about" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              About
            </Link>
            <Link href="/#resources" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              Resources
            </Link>
            <Link href="/#contact" onClick={() => setMobileOpen(false)} className="text-[14px] font-medium text-[#3C2B54]">
              Contact
            </Link>
            <div className="mt-2 flex gap-3 border-t border-[#F2ECF7] pt-3">
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl border border-[#DFD2EC] py-2 text-center text-[13px] font-semibold text-[#3C2B54]"
              >
                Register
              </Link>
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#5F1660] to-[#EC4899] py-2 text-center text-[13px] font-semibold text-white"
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
