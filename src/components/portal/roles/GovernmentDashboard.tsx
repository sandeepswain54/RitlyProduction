"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Building2,
  Factory,
  Home,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "procurement", label: "Procurement & Orders", icon: ShoppingCart },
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
  const { data, runAction } = useSupplyChainData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  // Create Purchase Order form
  const [mfgId, setMfgId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [quantity, setQuantity] = useState("20000");

  const manufacturers = useMemo(
    () => data.partners.filter((p) => p.org_type === "Company / Manufacturer"),
    [data.partners]
  );
  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );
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
  const inTransitCount = data.purchaseOrders.filter(
    (p) => p.status === "In Transit"
  ).length;
  const deliveredCount = data.purchaseOrders.filter(
    (p) => p.status === "Delivered" || p.status === "Completed"
  ).length;

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    const mfg = manufacturers.find((m) => m.id === mfgId) || manufacturers[0];
    const wh = warehouses.find((w) => w.id === warehouseId) || warehouses[0];
    setBusy(true);
    try {
      await runAction("create_po", {
        buyer_name: org.org_name,
        buyer_type: org.org_type,
        manufacturer_org_id: mfg?.id || null,
        manufacturer_name: mfg?.org_name || "Verified Manufacturer",
        warehouse_org_id: wh?.id || null,
        warehouse_name: wh?.org_name || "Central Warehouse",
        product_name: productName,
        quantity: Number(quantity),
      });
    } finally {
      setBusy(false);
    }
  };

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
      {activeTab === "dashboard" && (
        <>
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Products Procured</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {totalProcured.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Active Suppliers</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {manufacturers.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Active Orders</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {data.purchaseOrders.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">In Transit</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {inTransitCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Delivered</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {deliveredCount}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Warehouse Stock</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {totalWarehouseStock.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          {/* Supply Chain Overview Map + Quick Actions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-[15px] font-bold text-[#1E1633]">
                  <MapPin className="h-4 w-4 text-[#7E22CE]" />
                  Supply Chain Overview (OpenStreetMap)
                </h3>
                <span className="text-[12px] font-semibold text-[#16A34A]">
                  Live Telemetry
                </span>
              </div>
              <OpenStreetMapView
                markers={[
                  { id: "bbsr", label: "Bhubaneswar Central Hub", lat: 20.2961, lng: 85.8245, color: "#7E22CE" },
                  { id: "ctc", label: "Cuttack District", lat: 20.4625, lng: 85.883, color: "#16A34A" },
                  { id: "puri", label: "Puri District", lat: 19.8135, lng: 85.8312, color: "#2563EB" },
                  ...data.shipments.map((s) => ({
                    id: s.id,
                    label: `${s.shipment_no}: ${s.destination_name}`,
                    lat: s.dest_lat,
                    lng: s.dest_lng,
                    color: "#DB2777",
                  })),
                ]}
                routes={data.shipments.map((s) => ({
                  from: [s.origin_lat, s.origin_lng],
                  to: [s.dest_lat, s.dest_lng],
                }))}
              />
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Quick Actions
              </h3>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("procurement")}
                  className="flex w-full items-center gap-2 rounded-xl border border-[#D8B4FE] bg-[#FAF5FF] px-4 py-2.5 text-[13px] font-bold text-[#5A155D] hover:bg-[#F3E8FF]"
                >
                  <Plus className="h-4 w-4" /> Create Purchase Order
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("suppliers")}
                  className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-4 py-2.5 text-[13px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
                >
                  <Factory className="h-4 w-4 text-[#7E22CE]" /> View Manufacturers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("warehouses")}
                  className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-4 py-2.5 text-[13px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
                >
                  <Layers className="h-4 w-4 text-[#7E22CE]" /> Warehouse Inventory
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("reports")}
                  className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-4 py-2.5 text-[13px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#7E22CE]" /> Gemini AI Analytics
                </button>
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Recent Procurement Orders
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Order No.</th>
                    <th className="py-2 pr-3">Manufacturer</th>
                    <th className="py-2 pr-3">Destination Warehouse</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Quantity</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {data.purchaseOrders.map((po) => (
                    <tr key={po.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{po.po_number}</td>
                      <td className="py-2.5 pr-3">{po.manufacturer_name}</td>
                      <td className="py-2.5 pr-3">{po.warehouse_name}</td>
                      <td className="py-2.5 pr-3">{po.product_name}</td>
                      <td className="py-2.5 pr-3">{po.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                          {po.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {data.purchaseOrders.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#7C718D]">
                        No purchase orders yet. Create one in Procurement & Orders.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* PROCUREMENT & CREATE PO TAB */}
      {activeTab === "procurement" && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreatePO}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-4"
          >
            <h3 className="text-[16px] font-bold text-[#1E1633]">
              + Create Purchase Order (Govt → Manufacturer → Warehouse)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#5E5272]">
                  Select Manufacturer
                </label>
                <select
                  value={mfgId}
                  onChange={(e) => setMfgId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                >
                  <option value="">Default Verified Manufacturer</option>
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.org_name} ({m.district})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#5E5272]">
                  Destination Warehouse
                </label>
                <select
                  value={warehouseId}
                  onChange={(e) => setWarehouseId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                >
                  <option value="">Central Warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.org_name} ({w.district})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#5E5272]">
                  Product
                </label>
                <select
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                >
                  <option>Sanitary Pads</option>
                  <option>Reusable Cloth Pads</option>
                  <option>Menstrual Cups</option>
                  <option>Others</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#5E5272]">
                  Quantity (Packets)
                </label>
                <input
                  type="number"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2.5 text-[13px] font-semibold text-white"
            >
              {busy ? "Creating PO..." : "Submit Purchase Order"}
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              All Purchase Orders ({data.purchaseOrders.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">PO No.</th>
                    <th className="py-2 pr-3">Manufacturer</th>
                    <th className="py-2 pr-3">Warehouse</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Qty</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {data.purchaseOrders.map((po) => (
                    <tr key={po.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{po.po_number}</td>
                      <td className="py-2.5 pr-3">{po.manufacturer_name}</td>
                      <td className="py-2.5 pr-3">{po.warehouse_name}</td>
                      <td className="py-2.5 pr-3">{po.product_name}</td>
                      <td className="py-2.5 pr-3">{po.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 font-semibold text-[#7E22CE]">{po.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUPPLIERS / WAREHOUSES / INSTITUTIONS */}
      {activeTab === "suppliers" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Approved Manufacturers ({manufacturers.length})
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {manufacturers.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#EFE7F5] p-4">
                <p className="font-bold text-[#1E1633]">{m.org_name}</p>
                <p className="text-[12px] text-[#6E6182]">{m.district}, {m.state}</p>
              </div>
            ))}
          </div>
        </div>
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
                    <td className="py-2.5 text-[#16A34A] font-semibold">{w.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === "distribution" || activeTab === "institutions" || activeTab === "beneficiaries") && (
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
                <div key={s.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-3">
                  <span><strong>{s.shipment_no}</strong>: {s.origin_name} → {s.destination_name}</span>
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
                  <p className="text-[12px] text-[#6E6182]">{i.org_type} • {i.district}</p>
                </div>
              ))}
            </div>
          )}
          {activeTab === "beneficiaries" && (
            <div className="space-y-2 text-[12.5px]">
              {data.beneficiaryLogs.map((l) => (
                <div key={l.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-3">
                  <span><strong>{l.title}</strong> ({l.org_type}) — {l.beneficiary_count} beneficiaries</span>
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
            shipments: data.shipments.length,
            supplyRequests: data.supplyRequests.length,
          }}
        />
      )}
    </PortalLayout>
  );
}

