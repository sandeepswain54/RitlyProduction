"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BarChart3,
  Box,
  Clock,
  Home,
  Layers,
  PackageCheck,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Truck,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { RoleReportsModule } from "@/components/shared/RoleReportsModule";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "inward", label: "Goods Receiving (Inward)", icon: ArrowDownToLine },
  { id: "inventory", label: "Storage & Inventory", icon: Layers },
  { id: "allocation", label: "Stock Allocation", icon: Box },
  { id: "picking", label: "Picking & Packing", icon: PackageCheck },
  { id: "outward", label: "Dispatch (Outward)", icon: ArrowUpFromLine },
  { id: "returns", label: "Returns & Adjustments", icon: RotateCcw },
  { id: "expiry", label: "Expiry & Waste", icon: AlertTriangle },
  { id: "transfer", label: "Stock Transfer", icon: ArrowLeftRight },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "setup", label: "Warehouse Setup", icon: Settings },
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
  const [search, setSearch] = useState("");
  const [productFilter, setProductFilter] = useState("all");

  // Inward Stock Form
  const [batchNo, setBatchNo] = useState("WH-2026-001");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("15000");
  const [aisle, setAisle] = useState("Aisle A-01");

  // Transfer Form
  const [transferStockId, setTransferStockId] = useState("");
  const [destWhId, setDestWhId] = useState("");
  const [transferQty, setTransferQty] = useState("1000");

  // Logistics partner picker
  const [selectedLogisticsId, setSelectedLogisticsId] = useState("");
  const [nowTs] = useState(() => Date.now());

  const myStock = useMemo(
    () =>
      data.warehouseStock.filter(
        (w) => !w.warehouse_org_id || w.warehouse_org_id === org.id
      ),
    [data.warehouseStock, org.id]
  );

  const filteredStock = useMemo(() => {
    return myStock.filter((w) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || w.batch_no.toLowerCase().includes(q) || w.product_name.toLowerCase().includes(q);
      const matchProd = productFilter === "all" || w.product_name === productFilter;
      return matchSearch && matchProd;
    });
  }, [myStock, search, productFilter]);

  const otherWarehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse" && p.id !== org.id),
    [data.partners, org.id]
  );

  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const totalStock = myStock.reduce((s, w) => s + w.total_qty, 0);
  const availableStock = myStock.reduce((s, w) => s + w.available_qty, 0);
  const allocatedStock = myStock.reduce((s, w) => s + w.allocated_qty, 0);
  const inTransitCount = data.shipments.filter((s) =>
    ["Dispatched", "Picked Up", "In Transit"].includes(s.status)
  ).length;
  const nearExpiry = myStock
    .filter((w) => {
      if (!w.expiry_date) return false;
      const d = Math.ceil((new Date(w.expiry_date).getTime() - nowTs) / 86400000);
      return d >= 0 && d <= 60;
    })
    .reduce((s, w) => s + w.available_qty, 0);
  const expired = myStock
    .filter((w) => w.expiry_date && new Date(w.expiry_date).getTime() < nowTs)
    .reduce((s, w) => s + w.available_qty, 0);

  const productBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    myStock.forEach((w) => {
      map[w.product_name] = (map[w.product_name] || 0) + w.available_qty;
    });
    const total = Math.max(availableStock, 1);
    return Object.entries(map).map(([name, val]) => ({
      name,
      qty: val,
      pct: Math.round((val / total) * 1000) / 10,
    }));
  }, [myStock, availableStock]);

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
      setBatchNo(`WH-2026-${Math.floor(100 + Math.random() * 899)}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAllocateAndDispatch = async (reqId: string) => {
    const req = data.supplyRequests.find((r) => r.id === reqId);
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

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const dest = otherWarehouses.find((w) => w.id === destWhId) || otherWarehouses[0];
    setBusy(true);
    try {
      await runAction("transfer_warehouse_stock", {
        stock_id: transferStockId || myStock[0]?.id,
        dest_warehouse_id: dest?.id || org.id,
        dest_warehouse_name: dest?.org_name || "District Warehouse",
        quantity: Number(transferQty),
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
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">Total Stock</p>
              <p className="mt-1 text-[20px] font-extrabold">{totalStock.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">Available Stock</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#16A34A]">{availableStock.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">Allocated Stock</p>
              <p className="mt-1 text-[20px] font-extrabold">{allocatedStock.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">In Transit</p>
              <p className="mt-1 text-[20px] font-extrabold">{inTransitCount}</p>
            </div>
            <div className="rounded-2xl border border-[#FEF3C7] bg-[#FFFBEB] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">Near Expiry</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#D97706]">{nearExpiry.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] font-medium text-[#5E5272]">Expired</p>
              <p className="mt-1 text-[20px] font-extrabold text-[#DC2626]">{expired.toLocaleString("en-IN")}</p>
            </div>
          </div>

          {/* Middle Row: Stock by Product + Inward vs Outward + Quick Actions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Stock by Product</h3>
              <div className="space-y-2.5 text-[12px]">
                {productBreakdown.map((p) => (
                  <div key={p.name}>
                    <div className="flex justify-between font-semibold">
                      <span>{p.name}</span>
                      <span>{p.qty.toLocaleString("en-IN")} ({p.pct}%)</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F3E8FF]">
                      <div className="h-full bg-[#7E22CE] transition-all duration-500" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                ))}
                {productBreakdown.length === 0 && <p className="text-[#7C718D]">No stock yet.</p>}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Inward vs Outward</h3>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="flex flex-col items-center rounded-2xl bg-[#F3EEFF] p-4">
                  <span className="text-[22px] font-extrabold text-[#5A155D]">{totalStock.toLocaleString("en-IN")}</span>
                  <span className="mt-1 text-[11.5px] font-semibold text-[#6E6182]">Inward (Received)</span>
                </div>
                <div className="flex flex-col items-center rounded-2xl bg-[#ECF9F0] p-4">
                  <span className="text-[22px] font-extrabold text-[#16A34A]">{allocatedStock.toLocaleString("en-IN")}</span>
                  <span className="mt-1 text-[11.5px] font-semibold text-[#6E6182]">Outward (Dispatched)</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2 text-[11.5px] font-bold">
                <button type="button" onClick={() => setActiveTab("inward")} className="rounded-xl bg-[#F3EEFF] p-2.5 text-left text-[#5A155D] hover:bg-[#E7DBFF]">
                  Receive Stock (Inward)
                </button>
                <button type="button" onClick={() => setActiveTab("outward")} className="rounded-xl bg-[#ECF4FF] p-2.5 text-left text-[#1D4ED8] hover:bg-[#DBEAFE]">
                  Create Dispatch (Outward)
                </button>
                <button type="button" onClick={() => setActiveTab("allocation")} className="rounded-xl bg-[#ECF9F0] p-2.5 text-left text-[#15803D] hover:bg-[#D1F5DD]">
                  Allocate to Institutions
                </button>
                <button type="button" onClick={() => setActiveTab("transfer")} className="rounded-xl bg-[#FFF6EB] p-2.5 text-left text-[#B45309] hover:bg-[#FDE8CE]">
                  Stock Transfer
                </button>
                <button type="button" onClick={() => setActiveTab("returns")} className="rounded-xl bg-[#FAF5FF] p-2.5 text-left text-[#7E22CE] hover:bg-[#F3E8FF]">
                  Returns / Adjustments
                </button>
                <button type="button" onClick={() => setActiveTab("expiry")} className="rounded-xl bg-[#FFF0F5] p-2.5 text-left text-[#BE123C] hover:bg-[#FCE0EB]">
                  Expiry & Waste
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Row: Current Inventory + Warehouse Activities */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-[#1E1633]">Current Inventory (Batch-wise)</h3>
                <div className="flex gap-2">
                  <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)} className="h-8 rounded-xl border border-[#E2D6EE] px-2 text-[11.5px]">
                    <option value="all">All Products</option>
                    <option>Sanitary Pads</option>
                    <option>Reusable Cloth Pads</option>
                    <option>Menstrual Cups</option>
                  </select>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Batch..." className="h-8 rounded-xl border border-[#E2D6EE] pr-2.5 pl-8 text-[11.5px]" />
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                      <th className="py-2 pr-2">Batch No.</th>
                      <th className="py-2 pr-2">Product</th>
                      <th className="py-2 pr-2">Total</th>
                      <th className="py-2 pr-2">Available</th>
                      <th className="py-2 pr-2">Location</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF9]">
                    {filteredStock.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{w.batch_no}</td>
                        <td className="py-2.5 pr-2">{w.product_name}</td>
                        <td className="py-2.5 pr-2">{w.total_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 pr-2 font-bold text-[#16A34A]">{w.available_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 pr-2">{w.aisle_location}</td>
                        <td className="py-2.5">{w.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <Clock className="h-4 w-4 text-[#7E22CE]" /> Warehouse Activities
              </h3>
              <div className="space-y-2.5 text-[12px]">
                {data.shipments.slice(0, 4).map((s) => (
                  <div key={s.id} className="rounded-xl bg-[#FAF8FC] p-2.5">
                    <p className="font-bold text-[#1E1633]">{s.shipment_no} — {s.status}</p>
                    <p className="text-[11px] text-[#6E6182]">{s.product_name} ({s.quantity.toLocaleString("en-IN")}) → {s.destination_name}</p>
                  </div>
                ))}
                {data.shipments.length === 0 && <p className="text-[#7C718D]">No recent warehouse activities.</p>}
              </div>
            </div>
          </div>
        </>
      )}

      {(activeTab === "inward" || activeTab === "inventory" || activeTab === "returns" || activeTab === "expiry") && (
        <div className="space-y-5">
          <form onSubmit={handleReceiveInward} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">+ Receive Inward Stock</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <input required value={batchNo} onChange={(e) => setBatchNo(e.target.value)} placeholder="Batch No." className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option>Sanitary Pads</option>
                <option>Reusable Cloth Pads</option>
                <option>Menstrual Cups</option>
                <option>Others</option>
              </select>
              <input required type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantity" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input value={aisle} onChange={(e) => setAisle(e.target.value)} placeholder="Aisle Location" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Receive into Warehouse
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">Warehouse Batch Inventory ({myStock.length})</h3>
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

      {(activeTab === "allocation" || activeTab === "picking" || activeTab === "outward") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">
              Supply Requests Queue ({data.supplyRequests.length})
            </h3>
            <select value={selectedLogisticsId} onChange={(e) => setSelectedLogisticsId(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option value="">Auto-assign Logistics Partner</option>
              {logisticsPartners.map((lp) => (
                <option key={lp.id} value={lp.id}>{lp.org_name} ({lp.district})</option>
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
                {data.supplyRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-3 font-bold text-[#5A155D]">{req.request_no}</td>
                    <td className="py-3 pr-3">{req.requester_name}</td>
                    <td className="py-3 pr-3">{req.requester_type}</td>
                    <td className="py-3 pr-3">{req.product_name}</td>
                    <td className="py-3 pr-3">{req.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-3 pr-3 font-semibold text-[#7E22CE]">{req.status}</td>
                    <td className="py-3 text-right">
                      {req.status === "Pending" ? (
                        <button type="button" disabled={busy} onClick={() => handleAllocateAndDispatch(req.id)} className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-1.5 text-[11.5px] font-semibold text-white">
                          <Truck className="h-3.5 w-3.5" /> Allocate & Dispatch
                        </button>
                      ) : (
                        <span className="text-[11.5px] font-semibold text-[#16A34A]">✓ {req.status}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "transfer" && (
        <form onSubmit={handleTransfer} className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-xl">
          <h3 className="text-[16px] font-bold text-[#1E1633]">Stock Transfer to Another Warehouse</h3>
          <select value={transferStockId} onChange={(e) => setTransferStockId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
            {myStock.map((s) => (
              <option key={s.id} value={s.id}>{s.batch_no} — {s.product_name} ({s.available_qty} avail)</option>
            ))}
          </select>
          <select value={destWhId} onChange={(e) => setDestWhId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
            {otherWarehouses.map((w) => (
              <option key={w.id} value={w.id}>{w.org_name} ({w.district})</option>
            ))}
          </select>
          <input type="number" required value={transferQty} onChange={(e) => setTransferQty(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
          <button type="submit" disabled={busy || myStock.length === 0} className="rounded-xl bg-[#7E22CE] px-5 py-2.5 text-[13px] font-semibold text-white">
            Transfer Stock
          </button>
        </form>
      )}

      {activeTab === "setup" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6">
          <h3 className="text-[16px] font-bold text-[#1E1633]">Warehouse Setup & Configuration</h3>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2">
            <div><dt className="text-[#6E6182]">Warehouse Name</dt><dd className="font-semibold">{org.org_name}</dd></div>
            <div><dt className="text-[#6E6182]">Location</dt><dd className="font-semibold">{org.address}, {org.district}, {org.state}</dd></div>
            <div><dt className="text-[#6E6182]">Nodal Officer</dt><dd className="font-semibold">{org.contact_person} ({org.phone})</dd></div>
            <div><dt className="text-[#6E6182]">Registration No.</dt><dd className="font-semibold">{org.registration_no}</dd></div>
          </dl>
        </div>
      )}

      {activeTab === "reports" && (
        <RoleReportsModule
          role="Warehouse"
          reportTitle="Warehouse Inventory & Dispatch Analytics"
          kpis={[
            { label: "Total Stock", value: totalStock.toLocaleString("en-IN") },
            { label: "Available Stock", value: availableStock.toLocaleString("en-IN") },
            { label: "Allocated Stock", value: allocatedStock.toLocaleString("en-IN") },
            { label: "Near Expiry", value: nearExpiry.toLocaleString("en-IN") },
          ]}
          chartTitle="Available Stock by Product"
          bars={productBreakdown.map((p) => ({ label: p.name, value: p.qty }))}
          rows={myStock.map((w) => ({
            BatchNo: w.batch_no,
            Product: w.product_name,
            Total: w.total_qty,
            Allocated: w.allocated_qty,
            Available: w.available_qty,
            Status: w.status,
          }))}
          metricsSummary={{ totalStock, availableStock, allocatedStock, nearExpiry, expired }}
        />
      )}
    </PortalLayout>
  );
}
