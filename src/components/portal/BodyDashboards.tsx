"use client";

import React, { useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Box,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Factory,
  GraduationCap,
  Handshake,
  HeartPulse,
  Home,
  LogOut,
  MapPin,
  Stethoscope,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";
import type { OrganizationRecord, OrgType } from "@/types/organization";

interface BodyDashboardProps {
  org: OrganizationRecord;
  onSignOut: () => void;
}

const BODY_CONFIG: Record<
  OrgType,
  {
    badge: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
    tabs: { id: string; label: string }[];
    kpis: { label: string; value: string; sub: string }[];
    highlights: { title: string; detail: string; status: string }[];
  }
> = {
  "Government Department": {
    badge: "Government Nodal Portal",
    accent: "from-[#5A155D] to-[#7E22CE]",
    icon: Building2,
    tabs: [
      { id: "overview", label: "State / District Overview" },
      { id: "distribution", label: "Block Distribution" },
      { id: "institutions", label: "Linked Institutions" },
      { id: "compliance", label: "Compliance & Reports" },
    ],
    kpis: [
      { label: "Blocks Covered", value: "24", sub: "Active Nodal Blocks" },
      { label: "Units Distributed", value: "2,45,000", sub: "This Quarter" },
      { label: "Linked Schools & PHCs", value: "612", sub: "Verified Facilities" },
      { label: "Budget Utilization", value: "91.4%", sub: "FY 2025-26" },
    ],
    highlights: [
      {
        title: "Khordha Block-A Monthly Dispatch",
        detail: "42,000 sanitary pad packs dispatched to 118 schools",
        status: "Completed",
      },
      {
        title: "Anganwadi & Kishori Shakti Sync",
        detail: "Monthly adolescent nutrition & MHM data synced",
        status: "Active",
      },
      {
        title: "District Nodal Review Meeting",
        detail: "Quarterly stock audit & vendor compliance check",
        status: "Scheduled",
      },
    ],
  },
  NGO: {
    badge: "NGO Impact & Outreach Portal",
    accent: "from-[#9D174D] to-[#DB2777]",
    icon: Handshake,
    tabs: [
      { id: "overview", label: "Outreach Overview" },
      { id: "camps", label: "Awareness Camps" },
      { id: "inventory", label: "Kit Inventory" },
      { id: "donors", label: "Donor Reports" },
    ],
    kpis: [
      { label: "Beneficiaries Reached", value: "18,420", sub: "Across 64 Villages" },
      { label: "Awareness Camps", value: "86", sub: "Conducted This Quarter" },
      { label: "Dignity Kits Stock", value: "4,850", sub: "Ready for Dispatch" },
      { label: "Active Volunteers", value: "142", sub: "Field Coordinators" },
    ],
    highlights: [
      {
        title: "Rural Adolescent Workshop — Cuttack",
        detail: "320 girls attended menstrual hygiene & myth-busting session",
        status: "Completed",
      },
      {
        title: "SHG Pad Production Batch #19",
        detail: "2,500 biodegradable kits quality-checked & packed",
        status: "In Stock",
      },
      {
        title: "Q1 Donor Impact Report",
        detail: "Ready for CSR & foundation submission",
        status: "Ready",
      },
    ],
  },
  "Educational Institution": {
    badge: "Campus Wellness & Hygiene Portal",
    accent: "from-[#1D4ED8] to-[#7C3AED]",
    icon: GraduationCap,
    tabs: [
      { id: "overview", label: "Campus Overview" },
      { id: "dispensers", label: "Vending & Dispensers" },
      { id: "workshops", label: "Student Workshops" },
      { id: "feedback", label: "Anonymous Feedback" },
    ],
    kpis: [
      { label: "Enrolled Students", value: "2,340", sub: "Hostel & Day Scholars" },
      { label: "Smart Dispensers", value: "14", sub: "All Units Online" },
      { label: "Monthly Stock", value: "6,200", sub: "Pads Available" },
      { label: "Wellness Sessions", value: "12", sub: "This Semester" },
    ],
    highlights: [
      {
        title: "Girls Hostel Block-B Dispenser",
        detail: "Stock at 82% — auto-refill scheduled for Friday",
        status: "Healthy",
      },
      {
        title: "Campus Health & Hygiene Drive",
        detail: "Interactive session with visiting gynecologist",
        status: "Upcoming",
      },
      {
        title: "Student Satisfaction Survey",
        detail: "96% positive feedback on washroom & disposal facilities",
        status: "Completed",
      },
    ],
  },
  "Healthcare Organization": {
    badge: "Clinical & Community Health Portal",
    accent: "from-[#047857] to-[#0D9488]",
    icon: HeartPulse,
    tabs: [
      { id: "overview", label: "Clinical Overview" },
      { id: "asha", label: "ASHA & ANM Network" },
      { id: "pharmacy", label: "Clinical Inventory" },
      { id: "counseling", label: "Patient Counseling" },
    ],
    kpis: [
      { label: "Patients Counseled", value: "3,180", sub: "Adolescent & OPD" },
      { label: "ASHA Workers Linked", value: "94", sub: "Active Field Staff" },
      { label: "Clinical Kits Issued", value: "12,400", sub: "This Month" },
      { label: "Referral Follow-ups", value: "98.2%", sub: "On-time Completion" },
    ],
    highlights: [
      {
        title: "Adolescent Friendly Health Clinic (AFHC)",
        detail: "48 consultations logged this week with iron/MHM kits",
        status: "Active",
      },
      {
        title: "ASHA Monthly Supply Replenishment",
        detail: "All 12 sub-centers restocked for March cycle",
        status: "Completed",
      },
      {
        title: "PCOS & Anemia Screening Camp",
        detail: "Scheduled for Saturday at CHC Main Wing",
        status: "Scheduled",
      },
    ],
  },
  "Company / Manufacturer": {
    badge: "Manufacturer & Supplier Portal",
    accent: "from-[#B45309] to-[#D97706]",
    icon: Factory,
    tabs: [
      { id: "overview", label: "Production Overview" },
      { id: "batches", label: "Batch & Quality Lots" },
      { id: "tenders", label: "Tenders & Orders" },
      { id: "dispatch", label: "Warehouse Dispatch" },
    ],
    kpis: [
      { label: "Monthly Output", value: "4,80,000", sub: "Units Produced" },
      { label: "Active Batches", value: "18", sub: "ISO Quality Passed" },
      { label: "Pending Orders", value: "9", sub: "Govt & NGO Tenders" },
      { label: "On-Time Dispatch", value: "96.8%", sub: "To Regional Depots" },
    ],
    highlights: [
      {
        title: "Batch #MFG-2025-084 Quality Cleared",
        detail: "1,20,000 biodegradable pads cleared lab & hygiene checks",
        status: "Ready",
      },
      {
        title: "Odisha WCD Tender Allocation",
        detail: "Next tranche of 85,000 packs scheduled for Central Depot",
        status: "In Progress",
      },
      {
        title: "Raw Material Inventory Sync",
        detail: "Pulp & absorbent core stock sufficient for 45 days",
        status: "Healthy",
      },
    ],
  },
  Warehouse: {
    badge: "Warehouse & Depot Portal",
    accent: "from-[#4338CA] to-[#6366F1]",
    icon: Warehouse,
    tabs: [
      { id: "overview", label: "Depot Overview" },
      { id: "inbound", label: "Inbound Shipments" },
      { id: "inventory", label: "Bin & Batch Stock" },
      { id: "outbound", label: "Outbound Handoff" },
    ],
    kpis: [
      { label: "Total Stock Held", value: "3,42,000", sub: "Units in Storage" },
      { label: "Inbound Consignments", value: "7", sub: "Arriving This Week" },
      { label: "Outbound Orders", value: "22", sub: "Queued for Logistics" },
      { label: "Storage Utilization", value: "78%", sub: "4 Zones Active" },
    ],
    highlights: [
      {
        title: "Zone-A FEFO Batch Rotation",
        detail: "Oldest verified stock prioritized for Khordha & Puri dispatches",
        status: "Active",
      },
      {
        title: "Inbound Factory Lot #MFG-084",
        detail: "1,20,000 units received and scanned into Rack B-12",
        status: "Completed",
      },
      {
        title: "Humidity & Hygiene Inspection",
        detail: "Daily storage compliance audit passed",
        status: "Passed",
      },
    ],
  },
  "Logistic Partner": {
    badge: "Logistics & Fleet Portal",
    accent: "from-[#0F766E] to-[#14B8A6]",
    icon: Truck,
    tabs: [
      { id: "overview", label: "Fleet Overview" },
      { id: "trips", label: "Active Trips" },
      { id: "pod", label: "Proof of Delivery" },
      { id: "routes", label: "Route Performance" },
    ],
    kpis: [
      { label: "Active Vehicles", value: "28", sub: "GPS Tracked Fleet" },
      { label: "Deliveries Today", value: "46", sub: "Schools, PHCs & NGOs" },
      { label: "On-Time SLA", value: "97.1%", sub: "Last 30 Days" },
      { label: "Pending e-PODs", value: "3", sub: "Awaiting Sign-off" },
    ],
    highlights: [
      {
        title: "Route #OD-04 (Cuttack → Kendrapara)",
        detail: "12 school drops completed; 2 remaining before 5 PM",
        status: "In Transit",
      },
      {
        title: "Central Warehouse Pickup #WH-319",
        detail: "18,000 kits loaded and sealed for Balangir district",
        status: "Dispatched",
      },
      {
        title: "Digital e-POD Sync",
        detail: "43 signed delivery chalans synced to Super Admin",
        status: "Verified",
      },
    ],
  },
};

export function BodyDashboard({ org, onSignOut }: BodyDashboardProps) {
  const cfg = BODY_CONFIG[org.org_type];
  const BodyIcon = cfg.icon;
  const [activeTab, setActiveTab] = useState(cfg.tabs[0].id);

  return (
    <div className="flex min-h-screen bg-[#FAF8FC] text-[#1E1633]">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#EFE7F5] bg-white p-5 lg:flex">
        <div>
          <div className="flex items-center gap-2.5 pb-6">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${cfg.accent} text-white`}
            >
              <BodyIcon className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-[14px] font-bold text-[#1E1633]">
                RitlyProduction
              </p>
              <p className="text-[10.5px] font-semibold text-[#7E22CE]">
                {cfg.badge}
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {cfg.tabs.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                    isActive
                      ? `bg-gradient-to-r ${cfg.accent} font-semibold text-white shadow-sm`
                      : "font-medium text-[#463A59] hover:bg-[#F5EEF9]"
                  }`}
                >
                  {idx === 0 ? (
                    <Home className="h-4 w-4" />
                  ) : idx === 1 ? (
                    <Box className="h-4 w-4" />
                  ) : idx === 2 ? (
                    <ClipboardList className="h-4 w-4" />
                  ) : (
                    <BarChart3 className="h-4 w-4" />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] p-3.5 text-[12px]">
          <p className="font-bold text-[#1E1633]">{org.selected_plan || "Active Plan"}</p>
          <p className="mt-0.5 text-[#16A34A] font-semibold">
            ✓ Subscribed (Stripe Test)
          </p>
          <p className="mt-1 text-[11px] text-[#7C718D]">
            App ID: {org.application_id}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b border-[#EFE7F5] bg-white px-5 sm:px-7">
          <div>
            <h1 className="text-[16px] font-bold text-[#1E1633]">
              {org.org_name}
            </h1>
            <p className="text-[11.5px] text-[#6E6182]">
              {org.org_type} • {org.district}, {org.state}
            </p>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DAF0] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#5A155D] hover:bg-[#FAF5FF]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </header>

        <main className="flex-1 space-y-6 p-5 sm:p-7">
          {/* Welcome Banner */}
          <div
            className={`rounded-2xl bg-gradient-to-r ${cfg.accent} p-6 text-white shadow-sm`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11.5px] font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verified & Active
                </span>
                <h2 className="mt-2 text-[22px] font-extrabold">
                  Welcome, {org.contact_person}
                </h2>
                <p className="mt-1 text-[13px] text-white/90">
                  {cfg.badge} — Active Plan:{" "}
                  <span className="font-bold">
                    {org.selected_plan || "Standard"}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 text-[12.5px]">
                <Award className="h-5 w-5" />
                <span>{org.application_id}</span>
              </div>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {cfg.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-[12px] font-semibold ${
                  activeTab === tab.id
                    ? "bg-[#5A155D] text-white"
                    : "border border-[#E5DAF0] bg-white text-[#463A59]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {cfg.kpis.map((kpi, idx) => (
              <div
                key={kpi.label}
                className="rounded-2xl border border-[#EFE9F5] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#6E6182]">
                    {kpi.label}
                  </span>
                  {idx === 0 ? (
                    <MapPin className="h-4 w-4 text-[#7E22CE]" />
                  ) : idx === 1 ? (
                    <Users className="h-4 w-4 text-[#DB2777]" />
                  ) : idx === 2 ? (
                    <Activity className="h-4 w-4 text-[#16A34A]" />
                  ) : (
                    <Stethoscope className="h-4 w-4 text-[#2563EB]" />
                  )}
                </div>
                <p className="mt-2 text-[24px] font-extrabold text-[#1E1633]">
                  {kpi.value}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#7C718D]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Recent Activity / Module Highlights */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-[15.5px] font-bold text-[#1E1633]">
                {cfg.tabs.find((t) => t.id === activeTab)?.label} — Operational
                Feed
              </h3>
              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7C718D]">
                <Calendar className="h-3.5 w-3.5" /> Live Workspace
              </span>
            </div>

            <div className="divide-y divide-[#F4EEF9]">
              {cfg.highlights.map((item) => (
                <div
                  key={item.title}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div>
                    <p className="text-[13.5px] font-bold text-[#1E1633]">
                      {item.title}
                    </p>
                    <p className="text-[12.5px] text-[#645778]">
                      {item.detail}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F3E8FF] px-3 py-1 text-[11.5px] font-semibold text-[#7E22CE]">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

