"use client";

import React from "react";
import {
  BarChart3,
  Building2,
  FileText,
  Layers,
  Monitor,
  Settings,
  Users,
} from "lucide-react";

const SECTION_META: Record<
  string,
  {
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    cards: { title: string; value: string; note: string }[];
  }
> = {
  "organization-management": {
    title: "Organization Management",
    subtitle: "Manage Government departments, NGOs, Institutions, and Hospitals.",
    icon: Building2,
    cards: [
      { title: "Departments", value: "48", note: "State & District Nodal Bodies" },
      { title: "NGOs & Partners", value: "164", note: "Verified Field Partners" },
      { title: "Institutions & Hospitals", value: "2,948", note: "Active Facilities" },
    ],
  },
  "user-role-management": {
    title: "User & Role Management",
    subtitle: "Configure platform roles, RBAC permissions, and nodal accounts.",
    icon: Users,
    cards: [
      { title: "Super Admins", value: "3", note: "Full platform governance" },
      { title: "Nodal Officers", value: "412", note: "Organization administrators" },
      { title: "Field Staff", value: "871", note: "ASHA, coordinators & teachers" },
    ],
  },
  "master-data": {
    title: "Master Data",
    subtitle: "Maintain locations, districts, blocks, designations, and product SKUs.",
    icon: Layers,
    cards: [
      { title: "Districts & Blocks", value: "30 / 314", note: "Odisha Master Hierarchy" },
      { title: "Product Categories", value: "12", note: "Sanitary pads, cups & kits" },
      { title: "Designations", value: "24", note: "Standardized org roles" },
    ],
  },
  "platform-monitoring": {
    title: "Platform Monitoring",
    subtitle: "Monitor API uptime, Supabase sync health, and active sessions.",
    icon: Monitor,
    cards: [
      { title: "API Uptime", value: "99.98%", note: "Last 30 days" },
      { title: "Realtime Sync", value: "Active", note: "Supabase Postgres Changes" },
      { title: "Payment Gateway", value: "Test Mode", note: "Stripe Checkout Connected" },
    ],
  },
  "system-settings": {
    title: "System Settings",
    subtitle: "Configure notifications, Stripe billing keys, and security policies.",
    icon: Settings,
    cards: [
      { title: "Auth Policy", value: "Scrypt + HMAC", note: "Signed HTTP-Only Sessions" },
      { title: "Stripe Mode", value: "Test Mode", note: "INR Checkout Enabled" },
      { title: "Super Admin ID", value: "admin", note: "Configured via .env.local" },
    ],
  },
  "reports-analytics": {
    title: "Reports & Analytics",
    subtitle: "Export monthly distribution, survey impact, and compliance reports.",
    icon: BarChart3,
    cards: [
      { title: "Monthly Distribution", value: "43K+", note: "December Cycle" },
      { title: "Survey Responses", value: "22K+", note: "97.4% Completion" },
      { title: "Export Formats", value: "CSV / PDF", note: "Audit-ready datasets" },
    ],
  },
  "audit-logs": {
    title: "Audit Logs",
    subtitle: "Immutable trail of approvals, rejections, and payment events.",
    icon: FileText,
    cards: [
      { title: "Approval Events", value: "Live", note: "Tracked per Super Admin action" },
      { title: "Payment Logs", value: "Live", note: "Stripe Session IDs recorded" },
      { title: "Security Alerts", value: "0", note: "No unauthorized attempts" },
    ],
  },
};

export function AdminSectionView({ sectionId }: { sectionId: string }) {
  const key =
    SECTION_META[sectionId] !== undefined
      ? sectionId
      : sectionId.includes("department") ||
        sectionId.includes("ngo") ||
        sectionId.includes("institution")
      ? "organization-management"
      : sectionId.includes("location") ||
        sectionId.includes("product") ||
        sectionId.includes("designation")
      ? "master-data"
      : sectionId.includes("health") || sectionId.includes("usage")
      ? "platform-monitoring"
      : sectionId.includes("report") || sectionId.includes("survey")
      ? "reports-analytics"
      : "system-settings";

  const meta = SECTION_META[key];
  const Icon = meta.icon;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-[#7E22CE]">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[20px] font-extrabold text-[#25153A]">
              {meta.title}
            </h2>
            <p className="text-[13px] text-[#4C3E61]">{meta.subtitle}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {meta.cards.map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-xs"
          >
            <p className="text-[12.5px] font-semibold text-[#6E6182]">
              {c.title}
            </p>
            <p className="mt-1.5 text-[24px] font-extrabold text-[#1E1633]">
              {c.value}
            </p>
            <p className="mt-1 text-[12px] text-[#7C718D]">{c.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

