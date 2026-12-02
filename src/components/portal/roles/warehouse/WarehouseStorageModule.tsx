"use client";

import React, { useMemo, useState } from "react";
import { Layers, Search } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

export function WarehouseStorageModule({
  org,
  data,
}: {
  org: OrganizationRecord;
  data: SupplyChainState;
}) {
  const [subTab, setSubTab] = useState<"overview" | "zone" | "batch">("overview");
  const [productFilter, setProductFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const myStock = useMemo(
    () =>
      data.warehouseStock.filter(
        (w) => !w.warehouse_org_id || w.warehouse_org_id === org.id
      ),
    [data.warehouseStock, org.id]
  );

  const totalStock = myStock.reduce((s, w) => s + w.total_qty, 0);
  const availableStock = myStock.reduce((s, w) => s + w.available_qty, 0);
  const allocatedStock = myStock.reduce((s, w) => s + w.allocated_qty, 0);
  const inTransitCount = data.shipments.filter((s) =>
    ["Dispatched", "Picked Up", "In Transit"].includes(s.status)
  ).length;

  const productBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    myStock.forEach((w) => {
      map[w.product_name] = (map[w.product_name] || 0) + w.available_qty;
    });
    const total = Math.max(availableStock, 1);
    return Object.entries(map).map(([name, qty]) => ({
      name,
      qty,
      pct: Math.round((qty / total) * 1000) / 10,
    }));
  }, [myStock, availableStock]);

  const zoneBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    myStock.forEach((w) => {
      const zone = (w.aisle_location || "Aisle A-01").split("-")[0].trim();
      map[zone] = (map[zone] || 0) + w.available_qty;
    });
    const maxVal = Math.max(1, ...Object.values(map));
    return Object.entries(map).map(([zone, qty]) => ({
      zone,
      qty,
      pct: Math.round((qty / maxVal) * 100),
    }));
  }, [myStock]);

  const filteredStock = useMemo(() => {
    return myStock.filter((w) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || w.batch_no.toLowerCase().includes(q) || w.product_name.toLowerCase().includes(q);
      const matchProd = productFilter === "all" || w.product_name === productFilter;
      const matchStatus = statusFilter === "all" || w.status === statusFilter;
      return matchSearch && matchProd && matchStatus;
    });
  }, [myStock, search, productFilter, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "overview", label: "Inventory Overview" },
          { id: "zone", label: "Bin & Zone Stock" },
          { id: "batch", label: "Batch-wise Stock" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as "overview" | "zone" | "batch")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === t.id
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{totalStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Available Stock</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{availableStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Allocated Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{allocatedStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] text-[#5E5272]">In Transit</p>
          <p className="mt-1 text-[22px] font-extrabold">{inTransitCount}</p>
        </div>
      </div>

      {/* Charts: Inventory by Product + Stock by Warehouse Zone */}
      {(subTab === "overview" || subTab === "zone") && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
            <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Inventory by Product</h3>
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
              {productBreakdown.length === 0 && <p className="text-[#7C718D]">No stock available.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
            <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Stock by Warehouse Zone / Aisle</h3>
            <div className="flex items-end gap-4 pt-2">
              {zoneBreakdown.map((z) => (
                <div key={z.zone} className="flex flex-1 flex-col items-center">
                  <span className="mb-1 text-[11px] font-bold text-[#5A155D]">{z.qty.toLocaleString("en-IN")}</span>
                  <div className="flex h-28 w-10 items-end overflow-hidden rounded-xl bg-[#F3E8FF]">
                    <div className="w-full rounded-t-xl bg-gradient-to-t from-[#5A155D] to-[#A855F7] transition-all duration-500" style={{ height: `${Math.max(10, z.pct)}%` }} />
                  </div>
                  <span className="mt-2 text-[11px] font-semibold text-[#4C3E61]">{z.zone}</span>
                </div>
              ))}
              {zoneBreakdown.length === 0 && <p className="text-[12.5px] text-[#7C718D]">No zone data yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Batch-wise Inventory Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#1E1633]">Current Inventory (Batch-wise)</h3>
          <div className="flex flex-wrap gap-2">
            <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
              <option value="all">All Products</option>
              <option>Sanitary Pads</option>
              <option>Reusable Cloth Pads</option>
              <option>Menstrual Cups</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
              <option value="all">All Status</option>
              <option value="Available">Available</option>
              <option value="Partially Allocated">Partially Allocated</option>
              <option value="Allocated">Allocated</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Batch..." className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Batch No.</th>
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Mfg Date</th>
                <th className="py-2 pr-3">Expiry Date</th>
                <th className="py-2 pr-3">Total Qty</th>
                <th className="py-2 pr-3">Available</th>
                <th className="py-2 pr-3">Allocated</th>
                <th className="py-2 pr-3">Location</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {filteredStock.map((w) => (
                <tr key={w.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{w.batch_no}</td>
                  <td className="py-2.5 pr-3">{w.product_name}</td>
                  <td className="py-2.5 pr-3">{w.mfg_date || "—"}</td>
                  <td className="py-2.5 pr-3">{w.expiry_date || "—"}</td>
                  <td className="py-2.5 pr-3">{w.total_qty.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3 font-bold text-[#16A34A]">{w.available_qty.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3">{w.allocated_qty.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3">{w.aisle_location}</td>
                  <td className="py-2.5 font-semibold text-[#7E22CE]">{w.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

