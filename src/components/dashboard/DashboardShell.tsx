"use client";

import React, { useState } from "react";
import { Activity } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopHeader } from "@/components/layout/TopHeader";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { PlatformActivityChart } from "@/components/dashboard/PlatformActivityChart";
import { InstitutionCoverageChart } from "@/components/dashboard/InstitutionCoverageChart";
import { GeographicCoverageCard } from "@/components/dashboard/GeographicCoverageCard";
import { AdministrativeModules } from "@/components/dashboard/AdministrativeModules";
import { ApprovalVerificationView } from "@/components/admin/ApprovalVerificationView";
import { AdminSectionView } from "@/components/admin/AdminSectionViews";
import { useAdminTelemetry } from "@/hooks/useAdminTelemetry";
import {
  ADMIN_MODULES,
  GEOGRAPHIC_METRICS,
  INSTITUTION_COVERAGE_DATA,
  KPI_STATS,
  PLATFORM_ACTIVITY_DATA,
} from "@/data/dashboard.mock";

export function DashboardShell() {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { telemetry } = useAdminTelemetry();

  const filteredModules = searchQuery.trim()
    ? ADMIN_MODULES.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : ADMIN_MODULES;

  const handleModuleSelect = (moduleId: string) => {
    if (moduleId === "approvals") {
      setActiveNav("approval-verification");
    } else if (moduleId === "organizations") {
      setActiveNav("organization-management");
    } else if (moduleId === "users-roles") {
      setActiveNav("user-role-management");
    } else if (moduleId === "master-data") {
      setActiveNav("master-data");
    } else if (moduleId === "platform-monitoring") {
      setActiveNav("platform-monitoring");
    } else if (moduleId === "system-settings") {
      setActiveNav("system-settings");
    } else {
      setActiveNav(moduleId);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[#FAF8FC]">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeItemId={activeNav}
        onSelectNav={setActiveNav}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNavigate={setActiveNav}
        />

        <main className="flex-1 space-y-5 px-4 py-5 sm:px-6 lg:px-7">
          {activeNav === "dashboard" ? (
            <>
              <WelcomeBanner />
              <KpiGrid stats={telemetry?.kpis ?? KPI_STATS} />
              <section
                aria-label="Platform Analytics"
                className="grid grid-cols-1 gap-4 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <PlatformActivityChart
                    data={telemetry?.activitySeries ?? PLATFORM_ACTIVITY_DATA}
                  />
                </div>
                <div className="lg:col-span-3">
                  <InstitutionCoverageChart
                    totalLabel={
                      telemetry?.totalInstitutions ??
                      INSTITUTION_COVERAGE_DATA.totalLabel
                    }
                    slices={
                      telemetry?.coverageSlices ??
                      INSTITUTION_COVERAGE_DATA.slices
                    }
                  />
                </div>
                <div className="lg:col-span-4">
                  <GeographicCoverageCard
                    metrics={telemetry?.geoMetrics ?? GEOGRAPHIC_METRICS}
                    markers={telemetry?.mapMarkers ?? []}
                    routes={telemetry?.mapRoutes ?? []}
                  />
                </div>
              </section>

              {/* Live Cross-Platform Web + Mobile Operations Stream */}
              <section className="rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_10px_-4px_rgba(30,22,51,0.05)]">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F3E8FF] text-[#7E22CE]">
                      <Activity className="h-4 w-4" />
                    </span>
                    <h3 className="text-[15px] font-bold text-[#1E1633]">
                      Live Cross-Platform Operations Stream (Web & Mobile)
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
                    <span className="h-2 w-2 rounded-full bg-[#16A34A] animate-pulse" />
                    Supabase Realtime Active
                  </span>
                </div>

                {telemetry?.liveFeed && telemetry.liveFeed.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {telemetry.liveFeed.slice(0, 9).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#EFE7F5] bg-[#FAF8FC] p-3 text-[12.5px]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#7E22CE]">
                            {item.category}
                          </span>
                          <span className="text-[10.5px] text-[#7C718D]">
                            {new Date(item.created_at).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="mt-1.5 font-bold text-[#1E1633]">{item.title}</p>
                        <p className="mt-0.5 text-[11.5px] text-[#6E6182]">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="py-6 text-center text-[13px] text-[#7C718D]">
                    Live operations from Government, Company, Institution, Warehouse & Logistics portals will appear here automatically.
                  </p>
                )}
              </section>

              <AdministrativeModules
                modules={filteredModules}
                onSelectModule={handleModuleSelect}
              />
            </>
          ) : activeNav === "approval-verification" ? (
            <ApprovalVerificationView />
          ) : (
            <AdminSectionView sectionId={activeNav} />
          )}
        </main>
      </div>
    </div>
  );
}
