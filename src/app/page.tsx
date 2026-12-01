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
  BookOpen,
  Mail,
  Phone,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/PublicNavbar";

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
      "Register government departments, NGOs, institutions, and healthcare organizations.",
    icon: Layers,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "Inventory & Distribution",
    description:
      "Track menstrual product stock, manage distribution, and prevent stockouts.",
    icon: Box,
    bg: "bg-[#FCE7F3]",
    color: "text-[#DB2777]",
  },
  {
    title: "Program Management",
    description:
      "Plan, implement, and monitor awareness and health programs.",
    icon: CalendarCheck,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "Surveys & Feedback",
    description:
      "Create surveys, collect responses, and measure program impact.",
    icon: ClipboardCheck,
    bg: "bg-[#EDE9FE]",
    color: "text-[#6D28D9]",
  },
  {
    title: "Accessibility Mapping",
    description:
      "Identify service coverage and underserved locations.",
    icon: MapPin,
    bg: "bg-[#FCE7F3]",
    color: "text-[#DB2777]",
  },
  {
    title: "Reports & Analytics",
    description:
      "Get real-time insights and detailed reports for better decision-making.",
    icon: BarChart3,
    bg: "bg-[#FCE7F3]",
    color: "text-[#BE185D]",
  },
  {
    title: "Approval & Compliance",
    description:
      "Verify organizations, manage user access, and ensure accountability.",
    icon: ShieldCheck,
    bg: "bg-[#F3E8FF]",
    color: "text-[#7E22CE]",
  },
  {
    title: "AI Insights",
    description:
      "Get smart recommendations for product distribution and awareness planning.",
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
        className="relative overflow-hidden bg-gradient-to-br from-[#FBF7FE] via-[#F6ECF9] to-[#F9E3F0]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pt-10 pb-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pt-14 lg:pb-12">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center rounded-full border border-[#E5D2F2] bg-white/80 px-3.5 py-1 text-[12px] font-semibold text-[#7E22CE] shadow-xs">
              A Unified Platform for Menstrual Health
            </span>

            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.15] tracking-tight text-[#25153A] sm:text-[42px] lg:text-[46px]">
              Plan • Monitor • Distribute •{" "}
              <span className="bg-gradient-to-r from-[#5A155D] to-[#9333EA] bg-clip-text text-transparent">
                Create Awareness
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#4C3E61]">
              RitlyProduction connects Government departments, NGOs, educational
              institutions, and healthcare organizations to ensure better
              access, availability, and awareness of menstrual health products
              and services.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] via-[#701D75] to-[#8B2890] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(112,29,117,0.5)] transition-transform hover:-translate-y-0.5"
              >
                <span>Register Your Organization</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center rounded-xl border border-[#DFD2EC] bg-white px-6 py-3 text-[14px] font-semibold text-[#2E2042] shadow-xs transition-colors hover:border-[#A855F7] hover:bg-[#FAF5FF]"
              >
                Explore Services
              </Link>
            </div>
          </div>

          {/* Right Hero Image */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#EEDDF5] bg-white/40 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-students.jpg"
                alt="Students and young women empowered through RitlyProduction"
                className="h-[290px] w-full object-cover sm:h-[360px]"
              />
            </div>
          </div>
        </div>

        {/* Bottom 6 Stats Bar */}
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EDE2F5] bg-white/90 p-4 shadow-[0_6px_24px_-8px_rgba(30,22,51,0.08)] backdrop-blur-sm sm:grid-cols-3 lg:grid-cols-6">
            {HERO_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="flex items-center gap-3 rounded-xl px-2.5 py-2"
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
      <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-[#F3E8FF] px-4 py-1 text-[12px] font-semibold text-[#7E22CE]">
            Our Services
          </span>
          <h2 className="mt-3 text-[26px] font-extrabold tracking-tight text-[#25153A] sm:text-[32px]">
            A Comprehensive Menstrual Health Management Platform
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-[14px] text-[#5C4E70]">
            Digitize, monitor, and strengthen menstrual health programs across
            multiple stakeholders.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(30,22,51,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#D8B4FE] hover:shadow-md"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${svc.bg}`}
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
              Whether you are a State or District Government Department, an
              on-ground NGO, an Educational Institution, or a Healthcare
              Organization, RitlyProduction gives your team dedicated workflows
              for product distribution, awareness campaigns, and compliance.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {[
              { title: "Government Bodies", desc: "State, district & block-level telemetry" },
              { title: "NGOs & Trusts", desc: "Community camps & donor impact tracking" },
              { title: "Institutions", desc: "Campus dispensers & student wellness" },
              { title: "Healthcare", desc: "PHC/CHC clinical & ASHA integration" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EFE9F5] bg-[#FAF8FC] p-4"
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

      {/* RESOURCES & CONTACT */}
      <section id="resources" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#7E22CE]">
              <BookOpen className="h-5 w-5" />
              <h3 className="text-[17px] font-bold text-[#1E1633]">
                Resources & Onboarding Guide
              </h3>
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5C4E70]">
              New organizations can register in under 3 minutes. Once verified
              by the Super Admin team, choose your module plan and unlock your
              dedicated workspace immediately.
            </p>
            <div className="mt-4 flex gap-3">
              <Link
                href="/register"
                className="text-[13px] font-semibold text-[#7E22CE] hover:underline"
              >
                Start Registration →
              </Link>
              <Link
                href="/signin"
                className="text-[13px] font-semibold text-[#4B3F60] hover:underline"
              >
                Track Existing Application →
              </Link>
            </div>
          </div>

          <div
            id="contact"
            className="rounded-2xl border border-[#EFE9F5] bg-white p-6"
          >
            <h3 className="text-[17px] font-bold text-[#1E1633]">
              Contact Support
            </h3>
            <p className="mt-1 text-[13px] text-[#5C4E70]">
              Need help with organization verification or nodal onboarding?
            </p>
            <div className="mt-4 space-y-2 text-[13px] text-[#3C2B54]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#7E22CE]" />
                support@ritlyproduction.org
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#7E22CE]" />
                +91 674-239-0142 (Mon–Sat, 9 AM – 6 PM IST)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#EFE7F5] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-[12.5px] text-[#6D6080] sm:flex-row sm:px-6 lg:px-8">
          <p>© 2025 RitlyProduction — Menstrual Health Management Platform.</p>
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
