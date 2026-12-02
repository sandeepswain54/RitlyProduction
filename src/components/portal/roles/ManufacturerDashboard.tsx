"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Box,
  Building2,
  ClipboardList,
  Factory,
  Home,
  Layers,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";
import { ExcelImportButton } from "@/components/shared/ExcelImportButton";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "production", label: "Production & Batches", icon: Box },
  { id: "orders", label: "Orders & Contracts", icon: ClipboardList },
  { id: "dispatch", label: "Dispatch & Delivery", icon: Truck },
  { id: "inventory", label: "Inventory", icon: Layers },
  { id: "quality", label: "Quality & Compliance", icon: ShieldCheck },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "profile", label: "Company Profile", icon: Building2 },
];

export function ManufacturerDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, refresh, runAction } = useSupplyChainData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  // Add Product Form
  const [prodName, setProdName] = useState("Regular Sanitary Pads");
  const [prodSku, setProdSku] = useState("SP-REG-001");
  const [prodCat, setProdCat] = useState("Sanitary Pads");

  // Register Batch Form
  const [batchNo, setBatchNo] = useState("ABC-SP-2026-015");
  const [batchProduct, setBatchProduct] = useState("Sanitary Pads");
  const [batchQty, setBatchQty] = useState("25000");
  const [mfgDate, setMfgDate] = useState("2026-12-01");
  const [expDate, setExpDate] = useState("2028-11-30");

  // Dispatch PO Modal state
  const [selectedLogisticsId, setSelectedLogisticsId] = useState("");

  const myBatches = useMemo(
    () => data.batches.filter((b) => b.org_id === org.id),
    [data.batches, org.id]
  );

  const myOrders = useMemo(
    () =>
      data.purchaseOrders.filter(
        (po) => !po.manufacturer_org_id || po.manufacturer_org_id === org.id
      ),
    [data.purchaseOrders, org.id]
  );

  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const totalProduced = myBatches.reduce((sum, b) => sum + b.quantity, 0);
  const totalAvailable = myBatches.reduce((sum, b) => sum + b.available_qty, 0);
  const myShipments = data.shipments.filter((s) => s.reference_type === "PO");

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_product", {
        name: prodName,
        sku: prodSku,
        category: prodCat,
      });
      setProdSku(`SP-${Math.floor(100 + Math.random() * 899)}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_batch", {
        product_name: batchProduct,
        batch_no: batchNo,
        quantity: Number(batchQty),
        mfg_date: mfgDate,
        expiry_date: expDate,
      });
      setBatchNo(`ABC-SP-2026-${Math.floor(100 + Math.random() * 899)}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDispatchPo = async (poId: string) => {
    const po = myOrders.find((o) => o.id === poId);
    if (!po) return;
    const lp = logisticsPartners.find((p) => p.id === selectedLogisticsId);
    setBusy(true);
    try {
      await runAction("dispatch_po", {
        po_id: po.id,
        po_number: po.po_number,
        origin_name: `${org.org_name} (${org.district})`,
        destination_name: po.warehouse_name,
        warehouse_org_id: po.warehouse_org_id,
        logistics_org_id: lp?.id || null,
        logistics_name: lp?.org_name || "Assigned Logistics Partner",
        product_name: po.product_name,
        quantity: po.quantity,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified Supplier"
      title="Company Dashboard"
      subtitle={`Welcome, ${org.org_name} — Manufacture • Supply • Impact`}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {/* Top Banner */}
      {activeTab === "dashboard" && (
        <>
          <div className="rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] p-6">
            <h2 className="text-[22px] font-extrabold text-[#25153A]">
              Manufacture. Supply. Impact.
            </h2>
            <p className="mt-1 text-[13px] text-[#4C3E61]">
              Real-time production batches, government & NGO purchase orders,
              and live logistics dispatch tracking.
            </p>
          </div>

          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Total Production</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {totalProduced.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#7C3AED]">Packets Produced</p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Available Stock</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {totalAvailable.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#2563EB]">Ready for Dispatch</p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Active Orders</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myOrders.length}
              </p>
              <p className="text-[11px] text-[#B45309]">Govt & NGO POs</p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Active Batches</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myBatches.length}
              </p>
              <p className="text-[11px] text-[#16A34A]">QC Tracked</p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Shipments</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myShipments.length}
              </p>
              <p className="text-[11px] text-[#DB2777]">Live Dispatches</p>
            </div>
          </div>

          {/* Quick Actions + Recent Orders */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-[#1E1633]">
                  Recent Purchase Orders (Live from Govt / NGO)
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="text-[12px] font-semibold text-[#7E22CE] hover:underline"
                >
                  View All Orders →
                </button>
              </div>
              {myOrders.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-[#7C718D]">
                  No purchase orders received yet. When Government or NGO places a
                  PO, it appears here in real time.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                        <th className="py-2 pr-3">Order No.</th>
                        <th className="py-2 pr-3">Buyer</th>
                        <th className="py-2 pr-3">Product</th>
                        <th className="py-2 pr-3">Qty</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EEF9]">
                      {myOrders.slice(0, 5).map((po) => (
                        <tr key={po.id}>
                          <td className="py-2.5 pr-3 font-bold text-[#5A155D]">
                            {po.po_number}
                          </td>
                          <td className="py-2.5 pr-3">{po.buyer_name}</td>
                          <td className="py-2.5 pr-3">{po.product_name}</td>
                          <td className="py-2.5 pr-3">
                            {po.quantity.toLocaleString("en-IN")}
                          </td>
                          <td className="py-2.5">
                            <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">
                              {po.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("production")}
                  className="rounded-xl bg-[#F3EEFF] p-3 text-left text-[12.5px] font-bold text-[#5A155D] hover:bg-[#E7DBFF]"
                >
                  <Factory className="mb-1.5 h-5 w-5 text-[#7C3AED]" />
                  Register Batch
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="rounded-xl bg-[#ECF4FF] p-3 text-left text-[12.5px] font-bold text-[#1D4ED8] hover:bg-[#DBEAFE]"
                >
                  <ClipboardList className="mb-1.5 h-5 w-5 text-[#2563EB]" />
                  Process Orders
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("dispatch")}
                  className="rounded-xl bg-[#ECF9F0] p-3 text-left text-[12.5px] font-bold text-[#15803D] hover:bg-[#D1F5DD]"
                >
                  <Truck className="mb-1.5 h-5 w-5 text-[#16A34A]" />
                  Track Dispatch
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("reports")}
                  className="rounded-xl bg-[#FFF0F5] p-3 text-left text-[12.5px] font-bold text-[#BE123C] hover:bg-[#FCE0EB]"
                >
                  <BarChart3 className="mb-1.5 h-5 w-5 text-[#DB2777]" />
                  AI Analytics
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* PRODUCTION & BATCHES TAB */}
      {(activeTab === "production" || activeTab === "inventory") && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[18px] font-extrabold text-[#1E1633]">
              Production, Batches & Inventory
            </h2>
            <ExcelImportButton onImportComplete={refresh} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Add Product */}
            <form
              onSubmit={handleAddProduct}
              className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
            >
              <h3 className="text-[14.5px] font-bold text-[#1E1633]">
                + Add Product to Catalogue
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Product Name"
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
                <input
                  required
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  placeholder="SKU"
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
                <select
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                >
                  <option>Sanitary Pads</option>
                  <option>Reusable Cloth Pads</option>
                  <option>Menstrual Cups</option>
                  <option>Others</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Save Product
              </button>
            </form>

            {/* Register Batch */}
            <form
              onSubmit={handleRegisterBatch}
              className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
            >
              <h3 className="text-[14.5px] font-bold text-[#1E1633]">
                + Register Production Batch
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <input
                  required
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  placeholder="Batch No."
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
                <select
                  value={batchProduct}
                  onChange={(e) => setBatchProduct(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                >
                  <option>Sanitary Pads</option>
                  <option>Reusable Cloth Pads</option>
                  <option>Menstrual Cups</option>
                  <option>Others</option>
                </select>
                <input
                  required
                  type="number"
                  value={batchQty}
                  onChange={(e) => setBatchQty(e.target.value)}
                  placeholder="Quantity"
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
                <input
                  type="date"
                  value={mfgDate}
                  onChange={(e) => setMfgDate(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Register Batch
              </button>
            </form>
          </div>

          {/* Batches Table */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Batch Details ({myBatches.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Batch No.</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Mfg Date</th>
                    <th className="py-2 pr-3">Expiry</th>
                    <th className="py-2 pr-3">Total Qty</th>
                    <th className="py-2 pr-3">Available</th>
                    <th className="py-2">Quality</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {myBatches.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{b.batch_no}</td>
                      <td className="py-2.5 pr-3">{b.product_name}</td>
                      <td className="py-2.5 pr-3">{b.mfg_date}</td>
                      <td className="py-2.5 pr-3">{b.expiry_date}</td>
                      <td className="py-2.5 pr-3">{b.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3">{b.available_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                          {b.quality_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {myBatches.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-[#7C718D]">
                        No batches registered yet. Add one above or import Excel.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ORDERS & DISPATCH */}
      {activeTab === "orders" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-[#1E1633]">
              Government & NGO Orders ({myOrders.length})
            </h2>
            <select
              value={selectedLogisticsId}
              onChange={(e) => setSelectedLogisticsId(e.target.value)}
              className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option value="">Auto-assign Logistics Partner</option>
              {logisticsPartners.map((lp) => (
                <option key={lp.id} value={lp.id}>
                  {lp.org_name} ({lp.district})
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Order No.</th>
                  <th className="py-2 pr-3">Buyer</th>
                  <th className="py-2 pr-3">Destination Warehouse</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Quantity</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {myOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="py-3 pr-3 font-bold text-[#5A155D]">{po.po_number}</td>
                    <td className="py-3 pr-3">{po.buyer_name}</td>
                    <td className="py-3 pr-3">{po.warehouse_name}</td>
                    <td className="py-3 pr-3">{po.product_name}</td>
                    <td className="py-3 pr-3">{po.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {po.status === "New" || po.status === "In Progress" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDispatchPo(po.id)}
                          className="rounded-xl bg-[#7E22CE] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#6B21A8]"
                        >
                          Dispatch via Logistics
                        </button>
                      ) : (
                        <span className="text-[11.5px] font-semibold text-[#16A34A]">
                          ✓ Dispatched
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {myOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DISPATCH & LIVE MAP */}
      {activeTab === "dispatch" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Live Shipments ({myShipments.length})
            </h3>
            <div className="space-y-2.5">
              {myShipments.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#F2ECF7] p-3 text-[12.5px]"
                >
                  <div>
                    <p className="font-bold text-[#5A155D]">
                      {s.shipment_no} ({s.reference_no})
                    </p>
                    <p className="text-[#5E5272]">
                      {s.origin_name} → {s.destination_name} • {s.quantity.toLocaleString("en-IN")} units
                    </p>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                    {s.status}
                  </span>
                </div>
              ))}
              {myShipments.length === 0 && (
                <p className="py-6 text-center text-[13px] text-[#7C718D]">
                  No dispatches created yet.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Live Shipment Map (OpenStreetMap)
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

      {/* QUALITY & COMPLIANCE */}
      {activeTab === "quality" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Batch Quality & Compliance
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Batch No.</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Quality Status</th>
                  <th className="py-2 text-right">Update QC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {myBatches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-3 font-bold">{b.batch_no}</td>
                    <td className="py-2.5 pr-3">{b.product_name}</td>
                    <td className="py-2.5 pr-3">{b.quality_status}</td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAction("update_batch_quality", {
                            id: b.id,
                            quality_status: "Approved",
                          })
                        }
                        className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction("update_batch_quality", {
                            id: b.id,
                            quality_status: "Rejected",
                          })
                        }
                        className="rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTS & AI ANALYTICS */}
      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="Company / Manufacturer"
          metricsSummary={{
            totalProduced,
            totalAvailable,
            activeBatches: myBatches.length,
            purchaseOrders: myOrders.length,
            shipments: myShipments.length,
          }}
        />
      )}

      {/* COMPANY PROFILE */}
      {activeTab === "profile" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6">
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            Company Profile
          </h3>
          <dl className="mt-4 grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[#7C718D]">Company Name</dt>
              <dd className="font-semibold">{org.org_name}</dd>
            </div>
            <div>
              <dt className="text-[#7C718D]">Registration No.</dt>
              <dd className="font-semibold">{org.registration_no}</dd>
            </div>
            <div>
              <dt className="text-[#7C718D]">Contact Person</dt>
              <dd className="font-semibold">{org.contact_person} ({org.phone})</dd>
            </div>
            <div>
              <dt className="text-[#7C718D]">Address</dt>
              <dd className="font-semibold">{org.address}, {org.district}, {org.state}</dd>
            </div>
          </dl>
        </div>
      )}
    </PortalLayout>
  );
}

