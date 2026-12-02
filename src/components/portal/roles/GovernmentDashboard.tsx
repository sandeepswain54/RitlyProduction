"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  Factory,
  FileText,
  Home,
  Layers,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";
import { GovtOverviewModule } from "@/components/portal/roles/govt/GovtOverviewModule";
import { GovtProcurementModule } from "@/components/portal/roles/govt/GovtProcurementModule";
import { GovtContractsModule } from "@/components/portal/roles/govt/GovtContractsModule";
import { GovtSuppliersModule } from "@/components/portal/roles/govt/GovtSuppliersModule";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "procurement", label: "Procurement & Orders", icon: ShoppingCart },
  { id: "contracts", label: "Contracts & Agreements", icon: FileText },
  { id: "suppliers", label: "Suppliers / Manufacturers", icon: Factory },
  { id: "warehouses", label: "Inventory & Warehouses", icon: Layers },
  { id: "distribution", label: "Distribution & Delivery", icon: Truck },
  { id: "institutions", label: "Institution Management", icon: Building2 },
  { id: "beneficiaries", label: "Beneficiary & Coverage", icon: Users },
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
  const [activeTab, setActiveTab] = useState("dashboard");

  const institutions = useMemo(
    () =>
      data.partners.filter(
        (p) =>
          p.org_type === "Educational Institution" ||
          p.org_type === "NGO" ||
          p.org_type === "Healthcare Organization"
      ),
    [data.partners]
  );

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
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Live Warehouse Stock ({data.warehouseStock.length} batches)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                      <th className="py-2 pr-3">Warehouse</th>
                      <th className="py-2 pr-3">Batch</th>
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Available</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF9]">
                    {data.warehouseStock.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 pr-3 font-semibold">{w.warehouse_name}</td>
                        <td className="py-2.5 pr-3">{w.batch_no}</td>
                        <td className="py-2.5 pr-3">{w.product_name}</td>
                        <td className="py-2.5 pr-3">{w.available_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 font-semibold text-[#16A34A]">{w.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(activeTab === "distribution" ||
            activeTab === "institutions" ||
            activeTab === "beneficiaries") && (
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                {activeTab === "distribution"
                  ? `Live Shipments (${data.shipments.length})`
                  : activeTab === "institutions"
                  ? `Linked Institutions, NGOs & Healthcare (${institutions.length})`
                  : `Beneficiary & Outreach Logs (${data.beneficiaryLogs.length})`}
              </h3>
              {activeTab === "distribution" && (
                <div className="space-y-2 text-[12.5px]">
                  {data.shipments.map((s) => (
                    <div
                      key={s.id}
                      className="flex justify-between rounded-xl border border-[#F2ECF7] p-3"
                    >
                      <span>
                        <strong>{s.shipment_no}</strong>: {s.origin_name} →{" "}
                        {s.destination_name}
                      </span>
                      <span className="font-semibold text-[#7E22CE]">{s.status}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === "institutions" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {institutions.map((i) => (
                    <div key={i.id} className="rounded-xl border border-[#EFE7F5] p-4">
                      <p className="font-bold">{i.org_name}</p>
                      <p className="text-[12px] text-[#6E6182]">
                        {i.org_type} • {i.district}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === "beneficiaries" && (
                <div className="space-y-2 text-[12.5px]">
                  {data.beneficiaryLogs.map((l) => (
                    <div
                      key={l.id}
                      className="flex justify-between rounded-xl border border-[#F2ECF7] p-3"
                    >
                      <span>
                        <strong>{l.title}</strong> ({l.org_type}) —{" "}
                        {l.beneficiary_count} beneficiaries
                      </span>
                      <span className="text-[#6E6182]">{l.log_date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
              }}
            />
          )}
        </>
      )}
    </PortalLayout>
  );
}
