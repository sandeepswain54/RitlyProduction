"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Box,
  Calendar,
  Home,
  MapPin,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "request", label: "Place Supply Request", icon: ShoppingCart },
  { id: "orders", label: "My Orders & Deliveries", icon: Box },
  { id: "outreach", label: "Distribution & Outreach", icon: Calendar },
  { id: "beneficiaries", label: "Beneficiary Management", icon: Users },
  { id: "reports", label: "Program Reports (AI)", icon: BarChart3 },
];

export function NgoDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("5000");

  const [campTitle, setCampTitle] = useState("Menstrual Health Awareness Camp");
  const [benCount, setBenCount] = useState("250");

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const myRequests = useMemo(
    () => data.supplyRequests.filter((r) => r.requester_org_id === org.id),
    [data.supplyRequests, org.id]
  );

  const myLogs = useMemo(
    () => data.beneficiaryLogs.filter((l) => l.org_id === org.id),
    [data.beneficiaryLogs, org.id]
  );

  const handleRequestSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    const wh = warehouses.find((w) => w.id === warehouseId) || warehouses[0];
    setBusy(true);
    try {
      await runAction("create_supply_request", {
        requester_name: org.org_name,
        requester_type: org.org_type,
        warehouse_org_id: wh?.id || null,
        warehouse_name: wh?.org_name || "Central Warehouse",
        product_name: productName,
        quantity: Number(qty),
        district: org.district,
      });
      setActiveTab("orders");
    } finally {
      setBusy(false);
    }
  };

  const handleAddCamp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_beneficiary_log", {
        org_type: org.org_type,
        log_type: "Awareness Camp",
        title: campTitle,
        beneficiary_count: Number(benCount),
        quantity_used: Number(benCount) * 2,
        district: org.district,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified NGO"
      title="NGO Partner Dashboard"
      subtitle="Request, receive, distribute and report menstrual health product access for your programs"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Total Requests</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">{myRequests.length}</p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Fulfilled</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myRequests.filter((r) => r.status === "Delivered").length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">In Transit</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myRequests.filter((r) => r.status === "In Transit").length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Beneficiaries Reached</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myLogs.reduce((s, l) => s + l.beneficiary_count, 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
              <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#1E1633]">
                <MapPin className="h-4 w-4 text-[#7E22CE]" />
                Distribution Coverage (OpenStreetMap)
              </h3>
              <OpenStreetMapView
                markers={[
                  { id: "ngo-hub", label: `${org.org_name} (${org.district})`, lat: 20.4625, lng: 85.883, color: "#DB2777" },
                ]}
              />
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5 space-y-2.5">
              <h3 className="text-[15px] font-bold text-[#1E1633]">Quick Actions</h3>
              <button
                type="button"
                onClick={() => setActiveTab("request")}
                className="flex w-full items-center gap-2 rounded-xl bg-[#F3EEFF] px-4 py-2.5 text-[13px] font-bold text-[#5A155D]"
              >
                <ShoppingCart className="h-4 w-4" /> Place New Supply Request
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("outreach")}
                className="flex w-full items-center gap-2 rounded-xl bg-[#FFF0F5] px-4 py-2.5 text-[13px] font-bold text-[#BE123C]"
              >
                <Calendar className="h-4 w-4" /> Log Awareness Camp
              </button>
            </div>
          </div>
        </>
      )}

      {activeTab === "request" && (
        <form
          onSubmit={handleRequestSupply}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            Place NGO Supply Request
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option value="">Central Warehouse</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.org_name}
                </option>
              ))}
            </select>
            <select
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option>Sanitary Pads</option>
              <option>Reusable Cloth Pads</option>
              <option>Menstrual Cups</option>
            </select>
            <input
              type="number"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            {busy ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      )}

      {activeTab === "orders" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            My Orders & Deliveries ({myRequests.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Order No.</th>
                  <th className="py-2 pr-3">Warehouse</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {myRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{r.request_no}</td>
                    <td className="py-2.5 pr-3">{r.warehouse_name}</td>
                    <td className="py-2.5 pr-3">{r.product_name}</td>
                    <td className="py-2.5 pr-3">{r.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 font-semibold text-[#16A34A]">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === "outreach" || activeTab === "beneficiaries") && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddCamp}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
          >
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              + Log Awareness Camp / Outreach Activity
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                value={campTitle}
                onChange={(e) => setCampTitle(e.target.value)}
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                required
                type="number"
                value={benCount}
                onChange={(e) => setBenCount(e.target.value)}
                placeholder="Beneficiaries Reached"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Save Program Log
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            {myLogs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-[#F4EEF9] py-2.5 text-[12.5px]">
                <span><strong>{l.title}</strong> — {l.beneficiary_count} women & girls</span>
                <span className="text-[#6E6182]">{l.log_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="NGO"
          metricsSummary={{
            totalRequests: myRequests.length,
            delivered: myRequests.filter((r) => r.status === "Delivered").length,
            campsLogged: myLogs.length,
            beneficiariesReached: myLogs.reduce((s, l) => s + l.beneficiary_count, 0),
          }}
        />
      )}
    </PortalLayout>
  );
}

