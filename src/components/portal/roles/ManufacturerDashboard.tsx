"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Box,
  Building2,
  ClipboardList,
  Home,
  Layers,
  Link2,
  ShieldCheck,
  Truck,
  UserCheck,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useCompanyPortalData } from "@/hooks/useCompanyPortalData";
import { useCompanyOperations } from "@/hooks/useCompanyOperations";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { CompanyDashboardOverview } from "@/components/portal/roles/company/CompanyDashboardOverview";
import { ProductionBatchesModule } from "@/components/portal/roles/company/ProductionBatchesModule";
import { OrdersContractsModule } from "@/components/portal/roles/company/OrdersContractsModule";
import { DispatchDeliveryModule } from "@/components/portal/roles/company/DispatchDeliveryModule";
import { InventoryModule } from "@/components/portal/roles/company/InventoryModule";
import { QualityComplianceModule } from "@/components/portal/roles/company/QualityComplianceModule";
import { ReportsAnalyticsModule } from "@/components/portal/roles/company/ReportsAnalyticsModule";
import { CompanyProfileModule } from "@/components/portal/roles/company/CompanyProfileModule";
import { IntegrationsApiModule } from "@/components/portal/roles/company/IntegrationsApiModule";
import { CompanyEmployeesModule } from "@/components/portal/roles/company/CompanyEmployeesModule";
import { CompanyMobileOpsPanel } from "@/components/portal/roles/company/CompanyMobileOpsPanel";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "production", label: "Production & Batches", icon: Box },
  { id: "orders", label: "Orders & Contracts", icon: ClipboardList },
  { id: "dispatch", label: "Dispatch & Delivery", icon: Truck },
  { id: "inventory", label: "Inventory", icon: Layers },
  { id: "quality", label: "Quality & Compliance", icon: ShieldCheck },
  { id: "employees", label: "Employees & Staff", icon: UserCheck },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "profile", label: "Company Profile", icon: Building2 },
  { id: "integrations", label: "Integrations & API", icon: Link2 },
];

export function ManufacturerDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, loading, error, refresh, runAction, uploadFile } =
    useCompanyPortalData();
  const { ops, runOp } = useCompanyOperations();
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified Supplier"
      title="Company Dashboard"
      subtitle={`Welcome, ${org.org_name}`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-10 text-center text-[13.5px] font-semibold text-[#5A155D]">
          Loading real-time company records from Supabase...
        </div>
      ) : (
        <>
          {activeTab === "dashboard" && (
            <CompanyDashboardOverview data={data} onNavigate={setActiveTab} />
          )}
          {activeTab === "production" && (
            <>
              <ProductionBatchesModule
                data={data}
                runAction={runAction}
                uploadFile={uploadFile}
              />
              <CompanyMobileOpsPanel section="production" data={data} ops={ops} runOp={runOp} />
            </>
          )}
          {activeTab === "orders" && (
            <OrdersContractsModule
              data={data}
              runAction={runAction}
              uploadFile={uploadFile}
            />
          )}
          {activeTab === "dispatch" && (
            <>
              <DispatchDeliveryModule data={data} runAction={runAction} />
              <CompanyMobileOpsPanel section="dispatch" data={data} ops={ops} runOp={runOp} />
            </>
          )}
          {activeTab === "inventory" && (
            <InventoryModule
              data={data}
              refresh={refresh}
              runAction={runAction}
            />
          )}
          {activeTab === "quality" && (
            <>
              <QualityComplianceModule
                data={data}
                runAction={runAction}
                uploadFile={uploadFile}
              />
              <CompanyMobileOpsPanel section="quality" data={data} ops={ops} runOp={runOp} />
            </>
          )}
          {activeTab === "employees" && (
            <CompanyEmployeesModule data={data} ops={ops} runOp={runOp} />
          )}
          {activeTab === "reports" && (
            <>
              <ReportsAnalyticsModule data={data} />
              <CompanyMobileOpsPanel section="reports" data={data} ops={ops} runOp={runOp} />
            </>
          )}
          {activeTab === "profile" && (
            <CompanyProfileModule
              data={data}
              runAction={runAction}
              uploadFile={uploadFile}
            />
          )}
          {activeTab === "integrations" && (
            <IntegrationsApiModule data={data} runAction={runAction} />
          )}
        </>
      )}
    </PortalLayout>
  );
}
