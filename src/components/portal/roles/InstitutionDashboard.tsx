"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Box,
  HelpCircle,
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
  { id: "place-order", label: "Place Order", icon: ShoppingCart },
  { id: "track", label: "Track Orders", icon: MapPin },
  { id: "inventory", label: "Inventory & Stock", icon: Box },
  { id: "beneficiaries", label: "Beneficiary Management", icon: Users },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "grievance", label: "Grievance & Support", icon: HelpCircle },
];

export function InstitutionDashboard({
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

  const [benTitle, setBenTitle] = useState("Monthly Student Distribution");
  const [benCount, setBenCount] = useState("120");
  const [grievanceSub, setGrievanceSub] = useState("");
  const [grievanceDesc, setGrievanceDesc] = useState("");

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

  const myShipments = useMemo(
    () => data.shipments.filter((s) => s.destination_org_id === org.id),
    [data.shipments, org.id]
  );

  const deliveredOrders = myRequests.filter((r) => r.status === "Delivered");
  const availableStock =
    deliveredOrders.reduce((s, r) => s + r.quantity, 0) -
    myLogs.reduce((s, l) => s + l.quantity_used, 0);

  const handlePlaceOrder = async (e: React.FormEvent) => {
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
      setActiveTab("track");
    } finally {
      setBusy(false);
    }
  };

  const handleAddBeneficiary = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_beneficiary_log", {
        org_type: org.org_type,
        log_type: "Student Distribution",
        title: benTitle,
        beneficiary_count: Number(benCount),
        quantity_used: Number(benCount) * 2,
        district: org.district,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grievanceSub.trim()) return;
    setBusy(true);
    try {
      await runAction("add_grievance", {
        org_name: org.org_name,
        org_type: org.org_type,
        subject: grievanceSub,
        description: grievanceDesc,
      });
      setGrievanceSub("");
      setGrievanceDesc("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified Institution"
      title="Institution Dashboard"
      subtitle="Manage your orders, track supplies and ensure menstrual health for all students"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Total Orders</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myRequests.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Delivered Orders</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {deliveredOrders.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Available Stock</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {Math.max(0, availableStock).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Students Reached</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myLogs.reduce((s, l) => s + l.beneficiary_count, 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Recent Orders
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("place-order")}
                className="rounded-xl bg-[#7E22CE] px-3.5 py-1.5 text-[12px] font-semibold text-white"
              >
                + Place New Order
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Order No.</th>
                    <th className="py-2 pr-3">Warehouse</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Quantity</th>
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
                  {myRequests.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#7C718D]">
                        No orders placed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === "place-order" && (
        <form
          onSubmit={handlePlaceOrder}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            Place Supply Order to Warehouse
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
                  {w.org_name} ({w.district})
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
            {busy ? "Submitting..." : "Submit Supply Order"}
          </button>
        </form>
      )}

      {activeTab === "track" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Live Delivery Map (OpenStreetMap)
            </h3>
            <OpenStreetMapView
              markers={myShipments.flatMap((s) => [
                { id: `${s.id}-o`, label: s.origin_name, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
                { id: `${s.id}-d`, label: s.destination_name, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
              ])}
              routes={myShipments.map((s) => ({
                from: [s.origin_lat, s.origin_lng],
                to: [s.dest_lat, s.dest_lng],
              }))}
            />
          </div>
        </div>
      )}

      {(activeTab === "inventory" || activeTab === "beneficiaries") && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddBeneficiary}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
          >
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              + Record Student Distribution / Wellness Log
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                value={benTitle}
                onChange={(e) => setBenTitle(e.target.value)}
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                required
                type="number"
                value={benCount}
                onChange={(e) => setBenCount(e.target.value)}
                placeholder="Student Count"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Save Distribution Log
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            {myLogs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-[#F4EEF9] py-2.5 text-[12.5px]">
                <span><strong>{l.title}</strong> — {l.beneficiary_count} students</span>
                <span className="text-[#6E6182]">{l.log_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="Educational Institution"
          metricsSummary={{
            totalOrders: myRequests.length,
            delivered: deliveredOrders.length,
            availableStock,
            studentsReached: myLogs.reduce((s, l) => s + l.beneficiary_count, 0),
          }}
        />
      )}

      {activeTab === "grievance" && (
        <form
          onSubmit={handleSubmitGrievance}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-3 max-w-xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">Raise a Grievance</h3>
          <input
            required
            value={grievanceSub}
            onChange={(e) => setGrievanceSub(e.target.value)}
            placeholder="Subject"
            className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
          />
          <textarea
            required
            value={grievanceDesc}
            onChange={(e) => setGrievanceDesc(e.target.value)}
            placeholder="Describe your issue..."
            rows={3}
            className="w-full rounded-xl border border-[#E2D6EE] p-3 text-[12.5px]"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[13px] font-semibold text-white"
          >
            Submit Grievance
          </button>
        </form>
      )}
    </PortalLayout>
  );
}

