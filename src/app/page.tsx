import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Box,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  Landmark,
  Layers,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import {
  InteractiveResourcesAndContact,
  StakeholderExplorerSection,
} from "@/components/public/PublicInteractiveSections";

const HERO_STATS = [
  { label: "Organizations", value: "412", icon: Building2, color: "text-[#7C3AED]" },
  { label: "Institutions", value: "2,946", icon: Landmark, color: "text-[#D97706]" },
  { label: "Users", value: "1,286", icon: Users, color: "text-[#2563EB]" },
  { label: "Products Tracked", value: "18,72,500", icon: Box, color: "text-[#16A34A]" },
  { label: "Active Programs", value: "178", icon: Target, color: "text-[#DB2777]" },
  { label: "Data Completion", value: "97.4%", icon: TrendingUp, color: "text-[#9333EA]" },
];

const SERVICES = [
  {
    title: "Organization Registration",
    description:
      "Register government departments, manufacturers, warehouses, NGOs, and institutions.",
    icon: Layers,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "Inventory & Distribution",
    description:
      "Track menstrual product stock, batch expiry, GRNs, and prevent stockouts in real time.",
    icon: Box,
    bg: "bg-[#FCE7F3]",
    color: "text-[#DB2777]",
  },
  {
    title: "Program Management",
    description:
      "Plan, implement, and monitor awareness, hostel distribution, and health programs.",
    icon: CalendarCheck,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "Surveys & Field Reports",
    description:
      "Collect field inspections, photo evidence, and institutional stock verifications via mobile.",
    icon: ClipboardCheck,
    bg: "bg-[#EDE9FE]",
    color: "text-[#6D28D9]",
  },
  {
    title: "Live Route Mapping",
    description:
      "Track shipments with origin-to-destination polylines, distances, and e-POD confirmation.",
    icon: MapPin,
    bg: "bg-[#FCE7F3]",
    color: "text-[#DB2777]",
  },
  {
    title: "Reports & Analytics",
    description:
      "Get real-time insights and detailed reports across every supply-chain tier.",
    icon: BarChart3,
    bg: "bg-[#FCE7F3]",
    color: "text-[#BE185D]",
  },
  {
    title: "Approval & Compliance",
    description:
      "Enforce QC batch approvals, role-based access, and auditable stock movements.",
    icon: ShieldCheck,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "Multilingual AI Companion",
    description:
      "Empower users with Riya AI voice guidance and 3D menstrual health learning games.",
    icon: Sparkles,
    bg: "bg-[#FCE7F3]",
    color: "text-[#C026D3]",
  },
];

export default function PublicHomePage() {
  return (
    <div className="min-h-screen bg-[#FAF8FC] text-[#1E1633]">
      <PublicNavbar activePath="home" />

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#FBF7FE] via-[#F6ECF9] to-[#F9E3F0]"
      >
        {/* Ambient Animated Blobs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#E9D5FF]/60 blur-3xl animate-blob" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#FBCFE8]/60 blur-3xl animate-blob" />

        <div className="relative mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-10">
          {/* Left Copy */}
          <div className="lg:col-span-6 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E5D2F2] bg-white/90 px-3.5 py-1 text-[12px] font-semibold text-[#7E22CE] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#EC4899] animate-pulse" />
              A Unified Platform for Menstrual Health
            </span>

            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.15] tracking-tight text-[#25153A] sm:text-[42px] lg:text-[46px]">
              Plan • Monitor • Distribute •{" "}
              <span className="bg-gradient-to-r from-[#5A155D] via-[#9333EA] to-[#EC4899] bg-clip-text text-transparent">
                Create Awareness
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#4C3E61]">
              RitlyProduction connects Government departments, manufacturers,
              warehouses, logistics partners, educational institutions, NGOs,
              and healthcare organizations in real time.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] via-[#7E22CE] to-[#EC4899] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_10px_24px_-6px_rgba(126,34,206,0.5)] transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <span>Register Your Organization</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center rounded-xl border border-[#DFD2EC] bg-white/90 px-6 py-3 text-[14px] font-semibold text-[#2E2042] shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#A855F7] hover:bg-[#FAF5FF]"
              >
                Explore Services
              </Link>
            </div>
          </div>

          {/* Right Hero Image with Floating Cards */}
          <div className="relative lg:col-span-6 animate-fade-up">
            <div className="relative overflow-hidden rounded-3xl border border-[#EEDDF5] bg-white/50 shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-students.jpg"
                alt="Students and young women empowered through RitlyProduction"
                className="h-[290px] w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[360px]"
              />
            </div>

            <div className="animate-float-slow absolute -bottom-3 left-4 hidden rounded-2xl border border-[#EFE7F5] bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md sm:flex sm:items-center sm:gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11.5px] font-extrabold text-[#1E1633]">Real-Time Sync Active</p>
                <p className="text-[10.5px] text-[#6E6182]">Web & Mobile Connected</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 6 Stats Bar */}
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EDE2F5] bg-white/95 p-4 shadow-[0_8px_28px_-8px_rgba(30,22,51,0.1)] backdrop-blur-md sm:grid-cols-3 lg:grid-cols-6">
            {HERO_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-all hover:bg-[#FAF5FF] hover:-translate-y-0.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F1FC]">
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-[18px] font-extrabold leading-tight text-[#1E1633]">
                      {stat.value}
                    </p>
                    <p className="text-[11px] font-medium text-[#6B5E7E]">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* OUR SERVICES SECTION */}
      <section id="services" className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-[#F3E8FF] px-4 py-1 text-[12px] font-semibold text-[#7E22CE]">
            Our Services
          </span>
          <h2 className="mt-2 text-[26px] font-extrabold tracking-tight text-[#25153A] sm:text-[30px]">
            A Comprehensive Menstrual Health Management Platform
          </h2>
          <p className="mx-auto mt-1.5 max-w-2xl text-[14px] text-[#5C4E70]">
            Digitize, monitor, and strengthen menstrual health programs across
            multiple stakeholders.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="group rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(30,22,51,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C084FC] hover:shadow-[0_14px_30px_-12px_rgba(126,34,206,0.22)]"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${svc.bg}`}
                >
                  <Icon className={`h-5 w-5 ${svc.color}`} />
                </div>
                <h3 className="mt-4 text-[15px] font-bold text-[#1E1633]">
                  {svc.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#645778]">
                  {svc.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* INTERACTIVE STAKEHOLDER PORTAL EXPLORER */}
      <StakeholderExplorerSection />

      {/* ABOUT SECTION */}
      <section id="about" className="border-y border-[#EFE7F5] bg-white py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex rounded-full bg-[#FCE7F3] px-3.5 py-1 text-[12px] font-semibold text-[#BE185D]">
              About RitlyProduction
            </span>
            <h2 className="mt-3 text-[26px] font-extrabold text-[#25153A]">
              Connecting Every Stakeholder in One Transparent Ecosystem
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#584A6D]">
              Whether you are a State or District Government Department,
              Manufacturer, Warehouse, Logistic Partner, NGO, Educational
              Institution, or Healthcare Organization, RitlyProduction gives your
              team dedicated workflows for supply, verification, and awareness.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {[
              { title: "Government Bodies", desc: "State, district & block-level telemetry" },
              { title: "Manufacturers & Warehouses", desc: "Batch QC, GRNs & dispatch tracking" },
              { title: "Institutions & Hostels", desc: "Campus stock & aggregate student reach" },
              { title: "Logistics & Healthcare", desc: "Live route polylines, e-POD & outreach" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EFE9F5] bg-[#FAF8FC] p-4 transition-all hover:-translate-y-1 hover:border-[#D8B4FE] hover:bg-white hover:shadow-sm"
              >
                <h4 className="text-[14px] font-bold text-[#5A155D]">
                  {item.title}
                </h4>
                <p className="mt-1 text-[12px] text-[#645778]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE RESOURCES & CONTACT */}
      <InteractiveResourcesAndContact />

      {/* FOOTER */}
      <footer className="border-t border-[#EFE7F5] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-[12.5px] text-[#6D6080] sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 RitlyProduction — Menstrual Health Management Platform.</p>
          <div className="flex items-center gap-4">
            <Link href="/register" className="hover:text-[#7E22CE]">
              Register
            </Link>
            <Link href="/signin" className="hover:text-[#7E22CE]">
              Organization Sign In
            </Link>
            <Link href="/admin" className="font-semibold text-[#7E22CE] hover:underline">
              Super Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
