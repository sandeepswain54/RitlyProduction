"use client";

import React, { useState } from "react";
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
              <KpiGrid stats={KPI_STATS} />
              <section
                aria-label="Platform Analytics"
                className="grid grid-cols-1 gap-4 lg:grid-cols-12"
              >
                <div className="lg:col-span-5">
                  <PlatformActivityChart data={PLATFORM_ACTIVITY_DATA} />
                </div>
                <div className="lg:col-span-4">
                  <InstitutionCoverageChart
                    totalLabel={INSTITUTION_COVERAGE_DATA.totalLabel}
                    slices={INSTITUTION_COVERAGE_DATA.slices}
                  />
                </div>
                <div className="lg:col-span-3">
                  <GeographicCoverageCard metrics={GEOGRAPHIC_METRICS} />
                </div>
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
