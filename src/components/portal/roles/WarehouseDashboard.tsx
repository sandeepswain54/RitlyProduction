"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  Box,
  Home,
  Layers,
  Plus,
  Truck,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "inward", label: "Goods Receiving (Inward)", icon: ArrowDownToLine },
  { id: "inventory", label: "Storage & Inventory", icon: Layers },
  { id: "allocation", label: "Stock Allocation", icon: Box },
  { id: "outward", label: "Dispatch (Outward)", icon: ArrowUpFromLine },
  { id: "expiry", label: "Expiry & Waste", icon: AlertTriangle },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
];

export function WarehouseDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  // Manual Inward Stock form
  const [batchNo, setBatchNo] = useState("WH-2026-001");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("15000");
  const [aisle, setAisle] = useState("Aisle A-01");

  // Logistics partner picker for outward dispatch
  const [selectedLogisticsId, setSelectedLogisticsId] = useState("");

  const myStock = useMemo(
    () =>
      data.warehouseStock.filter(
        (w) => !w.warehouse_org_id || w.warehouse_org_id === org.id
      ),
    [data.warehouseStock, org.id]
  );

  const incomingPOs = useMemo(
    () =>
      data.purchaseOrders.filter(
        (po) => !po.warehouse_org_id || po.warehouse_org_id === org.id
      ),
    [data.purchaseOrders, org.id]
  );

  const supplyRequests = data.supplyRequests;
  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const totalStock = myStock.reduce((s, w) => s + w.total_qty, 0);
  const availableStock = myStock.reduce((s, w) => s + w.available_qty, 0);
  const allocatedStock = myStock.reduce((s, w) => s + w.allocated_qty, 0);

  const handleReceiveInward = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("receive_warehouse_stock", {
        warehouse_name: org.org_name,
        batch_no: batchNo,
        product_name: productName,
        quantity: Number(qty),
        aisle_location: aisle,
      });
      setBatchNo(`WH-${Math.floor(1000 + Math.random() * 8999)}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAllocateAndDispatch = async (reqId: string) => {
    const req = supplyRequests.find((r) => r.id === reqId);
    if (!req) return;
    const lp = logisticsPartners.find((p) => p.id === selectedLogisticsId);
    const matchingStock = myStock.find(
      (s) => s.product_name === req.product_name && s.available_qty > 0
    );

    setBusy(true);
    try {
      await runAction("allocate_and_dispatch_request", {
        request_id: req.id,
        request_no: req.request_no,
        requester_org_id: req.requester_org_id,
        requester_name: req.requester_name,
        district: req.district,
        warehouse_name: org.org_name,
        product_name: req.product_name,
        quantity: req.quantity,
        stock_id: matchingStock?.id || null,
        logistics_org_id: lp?.id || null,
        logistics_name: lp?.org_name || "Assigned Logistics Partner",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Active Warehouse"
      title="Warehouse Dashboard"
      subtitle="Manage receiving, storage, allocation and dispatch of menstrual health products"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Total Stock</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {totalStock.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Available Stock</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {availableStock.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Allocated Stock</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {allocatedStock.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Incoming POs</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {incomingPOs.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Supply Requests</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {supplyRequests.filter((r) => r.status === "Pending").length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-4">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Active Batches</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
                {myStock.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
              <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
                Current Inventory (Batch-wise)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                      <th className="py-2 pr-3">Batch No.</th>
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Total Qty</th>
                      <th className="py-2 pr-3">Available</th>
                      <th className="py-2 pr-3">Location</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF9]">
                    {myStock.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{w.batch_no}</td>
                        <td className="py-2.5 pr-3">{w.product_name}</td>
                        <td className="py-2.5 pr-3">{w.total_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 pr-3">{w.available_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 pr-3">{w.aisle_location}</td>
                        <td className="py-2.5">
                          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                            {w.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {myStock.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-[#7C718D]">
                          No stock yet. Receive inward stock or wait for Logistics delivery of a Govt PO.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4 space-y-2.5">
              <h3 className="text-[15px] font-bold text-[#1E1633]">Quick Actions</h3>
              <button
                type="button"
                onClick={() => setActiveTab("inward")}
                className="flex w-full items-center gap-2 rounded-xl bg-[#F3EEFF] px-4 py-2.5 text-[13px] font-bold text-[#5A155D]"
              >
                <ArrowDownToLine className="h-4 w-4" /> Receive Stock (Inward)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("allocation")}
                className="flex w-full items-center gap-2 rounded-xl bg-[#ECF9F0] px-4 py-2.5 text-[13px] font-bold text-[#15803D]"
              >
                <Truck className="h-4 w-4" /> Allocate & Dispatch Requests
              </button>
            </div>
          </div>
        </>
      )}

      {(activeTab === "inward" || activeTab === "inventory" || activeTab === "expiry") && (
        <div className="space-y-5">
          <form
            onSubmit={handleReceiveInward}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
          >
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">
              + Receive Inward Stock
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input
                required
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                placeholder="Batch No."
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <select
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              >
                <option>Sanitary Pads</option>
                <option>Reusable Cloth Pads</option>
                <option>Menstrual Cups</option>
                <option>Others</option>
              </select>
              <input
                required
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Quantity"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                value={aisle}
                onChange={(e) => setAisle(e.target.value)}
                placeholder="Aisle Location"
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Receive into Warehouse
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
              Warehouse Batch Inventory ({myStock.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Batch No.</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">Allocated</th>
                    <th className="py-2 pr-3">Available</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {myStock.map((w) => (
                    <tr key={w.id}>
                      <td className="py-2.5 pr-3 font-bold">{w.batch_no}</td>
                      <td className="py-2.5 pr-3">{w.product_name}</td>
                      <td className="py-2.5 pr-3">{w.total_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3">{w.allocated_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3">{w.available_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 font-semibold text-[#16A34A]">{w.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(activeTab === "allocation" || activeTab === "outward") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">
              Supply Requests from Institutions / NGOs / Healthcare ({supplyRequests.length})
            </h3>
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
                  <th className="py-2 pr-3">Request No.</th>
                  <th className="py-2 pr-3">Requester</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {supplyRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-3 font-bold text-[#5A155D]">{req.request_no}</td>
                    <td className="py-3 pr-3">{req.requester_name}</td>
                    <td className="py-3 pr-3">{req.requester_type}</td>
                    <td className="py-3 pr-3">{req.product_name}</td>
                    <td className="py-3 pr-3">{req.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-3 pr-3 font-semibold text-[#7E22CE]">{req.status}</td>
                    <td className="py-3 text-right">
                      {req.status === "Pending" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleAllocateAndDispatch(req.id)}
                          className="rounded-xl bg-[#7E22CE] px-3 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#6B21A8]"
                        >
                          Allocate & Dispatch
                        </button>
                      ) : (
                        <span className="text-[11.5px] font-semibold text-[#16A34A]">
                          ✓ {req.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {supplyRequests.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-[#7C718D]">
                      No supply requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="Warehouse"
          metricsSummary={{
            totalStock,
            availableStock,
            allocatedStock,
            pendingRequests: supplyRequests.filter((r) => r.status === "Pending").length,
          }}
        />
      )}
    </PortalLayout>
  );
}

