"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  ClipboardList,
  Factory,
  FileText,
  Home,
  Layers,
  QrCode,
  ShoppingCart,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { useGovtOperations } from "@/hooks/useGovtOperations";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";
import { GovtOverviewModule } from "@/components/portal/roles/govt/GovtOverviewModule";
import { GovtProcurementModule } from "@/components/portal/roles/govt/GovtProcurementModule";
import { GovtContractsModule } from "@/components/portal/roles/govt/GovtContractsModule";
import { GovtSuppliersModule } from "@/components/portal/roles/govt/GovtSuppliersModule";
import { GovtInventoryWarehousesModule } from "@/components/portal/roles/govt/GovtInventoryWarehousesModule";
import { GovtDistributionModule } from "@/components/portal/roles/govt/GovtDistributionModule";
import { GovtInstitutionsModule } from "@/components/portal/roles/govt/GovtInstitutionsModule";
import { GovtBeneficiaryModule } from "@/components/portal/roles/govt/GovtBeneficiaryModule";
import { GovtEmployeesModule } from "@/components/portal/roles/govt/GovtEmployeesModule";
import { GovtFieldOperationsModule } from "@/components/portal/roles/govt/GovtFieldOperationsModule";
import { GovtReportsInspectionsModule } from "@/components/portal/roles/govt/GovtReportsInspectionsModule";
import { GovtTraceabilityModule } from "@/components/portal/roles/govt/GovtTraceabilityModule";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "traceability", label: "Product Traceability", icon: QrCode },
  { id: "procurement", label: "Procurement & Orders", icon: ShoppingCart },
  { id: "contracts", label: "Contracts & Agreements", icon: FileText },
  { id: "suppliers", label: "Suppliers / Manufacturers", icon: Factory },
  { id: "warehouses", label: "Inventory & Warehouses", icon: Layers },
  { id: "distribution", label: "Distribution & Delivery", icon: Truck },
  { id: "institutions", label: "Institution Management", icon: Building2 },
  { id: "beneficiaries", label: "Beneficiary & Coverage", icon: Users },
  { id: "employees", label: "Employees & Field Staff", icon: UserCheck },
  { id: "field-operations", label: "Field Operations & Tasks", icon: ClipboardList },
  { id: "field-reports", label: "Field Reports & Inspections", icon: ClipboardCheck },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
];

export function GovernmentDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, loading, runAction } = useSupplyChainData();
  const { ops, runOp } = useGovtOperations();
  const [activeTab, setActiveTab] = useState("dashboard");

  const totalProcured = data.purchaseOrders.reduce((s, p) => s + p.quantity, 0);
  const totalWarehouseStock = data.warehouseStock.reduce(
    (s, w) => s + w.available_qty,
    0
  );

  return (
    <PortalLayout
      org={org}
      roleBadge="Government Portal"
      title="Government Dashboard"
      subtitle="Plan, procure, monitor and ensure timely supply of menstrual health products"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {loading ? (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-10 text-center text-[13.5px] font-semibold text-[#5A155D]">
          Loading real-time government telemetry from Supabase...
        </div>
      ) : (
        <>
          {activeTab === "dashboard" && (
            <GovtOverviewModule data={data} onNavigate={setActiveTab} />
          )}

          {activeTab === "procurement" && (
            <GovtProcurementModule org={org} data={data} runAction={runAction} />
          )}

          {activeTab === "contracts" && (
            <GovtContractsModule org={org} data={data} runAction={runAction} />
          )}

          {activeTab === "suppliers" && (
            <GovtSuppliersModule data={data} onNavigate={setActiveTab} />
          )}

          {activeTab === "warehouses" && (
            <GovtInventoryWarehousesModule data={data} runAction={runAction} />
          )}

          {activeTab === "distribution" && (
            <GovtDistributionModule data={data} runAction={runAction} />
          )}

          {activeTab === "institutions" && (
            <GovtInstitutionsModule data={data} runAction={runAction} />
          )}

          {activeTab === "beneficiaries" && (
            <GovtBeneficiaryModule org={org} data={data} runAction={runAction} />
          )}

          {activeTab === "traceability" && <GovtTraceabilityModule />}

          {activeTab === "employees" && (
            <GovtEmployeesModule ops={ops} runOp={runOp} />
          )}

          {activeTab === "field-operations" && (
            <GovtFieldOperationsModule ops={ops} runOp={runOp} />
          )}

          {activeTab === "field-reports" && (
            <GovtReportsInspectionsModule ops={ops} runOp={runOp} />
          )}

          {activeTab === "reports" && (
            <GeminiInsightsCard
              role="Government Department"
              metricsSummary={{
                totalProcured,
                totalWarehouseStock,
                purchaseOrders: data.purchaseOrders.length,
                contracts: data.contracts.length,
                shipments: data.shipments.length,
                supplyRequests: data.supplyRequests.length,
                beneficiaries: data.beneficiaryLogs.reduce(
                  (s, l) => s + l.beneficiary_count,
                  0
                ),
              }}
            />
          )}
        </>
      )}
    </PortalLayout>
  );
}
