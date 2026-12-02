"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Download,
  Layers,
  MapPin,
  Plus,
  Search,
  Warehouse,
  X,
} from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";

interface GovtInventoryWarehousesModuleProps {
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtInventoryWarehousesModule({
  data,
  runAction,
}: GovtInventoryWarehousesModuleProps) {
  const [subTab, setSubTab] = useState<"overview" | "warehouses" | "movements">("overview");
  const [search, setSearch] = useState("");
  const [whFilter, setWhFilter] = useState("all");
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [stockId, setStockId] = useState("");
  const [destWhId, setDestWhId] = useState("");
  const [transferQty, setTransferQty] = useState("1000");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [nowTs] = useState(() => Date.now());

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const totalStock = data.warehouseStock.reduce((s, w) => s + w.total_qty, 0);
  const usableStock = data.warehouseStock.reduce((s, w) => s + w.available_qty, 0);
  const nearExpiry = data.warehouseStock
    .filter((w) => {
      if (!w.expiry_date) return false;
      const d = Math.ceil((new Date(w.expiry_date).getTime() - nowTs) / 86400000);
      return d >= 0 && d <= 60;
    })
    .reduce((s, w) => s + w.available_qty, 0);
  const expiredStock = data.warehouseStock
    .filter((w) => w.expiry_date && new Date(w.expiry_date).getTime() < nowTs)
    .reduce((s, w) => s + w.available_qty, 0);
  const lowStockItems = data.warehouseStock.filter((w) => w.available_qty < 5000).length;

  const filteredStock = useMemo(() => {
    return data.warehouseStock.filter((w) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        w.product_name.toLowerCase().includes(q) ||
        w.batch_no.toLowerCase().includes(q) ||
        w.warehouse_name.toLowerCase().includes(q);
      const matchWh = whFilter === "all" || w.warehouse_name === whFilter;
      return matchSearch && matchWh;
    });
  }, [data.warehouseStock, search, whFilter]);

  const productBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    data.warehouseStock.forEach((w) => {
      map[w.product_name] = (map[w.product_name] || 0) + w.available_qty;
    });
    const total = Math.max(usableStock, 1);
    return Object.entries(map).map(([name, qty]) => ({
      name,
      qty,
      pct: Math.round((qty / total) * 1000) / 10,
    }));
  }, [data.warehouseStock, usableStock]);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const dest = warehouses.find((w) => w.id === destWhId) || warehouses[0];
    setBusy(true);
    setError("");
    try {
      await runAction("transfer_warehouse_stock", {
        stock_id: stockId || data.warehouseStock[0]?.id,
        dest_warehouse_id: dest?.id,
        dest_warehouse_name: dest?.org_name || "District Warehouse",
        quantity: Number(transferQty),
      });
      setShowTransferModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed.");
    } finally {
      setBusy(false);
    }
  };

  const downloadReport = () => {
    const headers = ["Warehouse", "Batch No", "Product", "Total", "Allocated", "Available", "Status"];
    const rows = filteredStock.map((w) => [
      `"${w.warehouse_name}"`,
      w.batch_no,
      `"${w.product_name}"`,
      w.total_qty,
      w.allocated_qty,
      w.available_qty,
      w.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govt-warehouse-inventory.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview & Stock", icon: Layers },
            { id: "warehouses", label: `Warehouses (${warehouses.length})`, icon: Warehouse },
            { id: "movements", label: "Recent Activity", icon: ArrowLeftRight },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as "overview" | "warehouses" | "movements")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
                  subTab === t.id
                    ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                    : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (data.warehouseStock.length > 0) setStockId(data.warehouseStock[0].id);
              setError("");
              setShowTransferModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <ArrowLeftRight className="h-4 w-4 text-[#7E22CE]" /> Transfer Stock
          </button>
          <button
            type="button"
            onClick={downloadReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <Download className="h-4 w-4" /> Generate Report
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Stock</p>
          <p className="mt-1 text-[20px] font-extrabold">{totalStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Usable Stock</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#16A34A]">{usableStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Low Stock Items</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#D97706]">{lowStockItems}</p>
        </div>
        <div className="rounded-2xl border border-[#FEF3C7] bg-[#FFFBEB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Near Expiry</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#B45309]">{nearExpiry.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Expired Stock</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#DC2626]">{expiredStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Warehouses</p>
          <p className="mt-1 text-[20px] font-extrabold">{warehouses.length}</p>
        </div>
      </div>

      {subTab === "overview" && (
        <>
          {/* Category Breakdown + Low Stock Alerts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
                Stock by Product Category
              </h3>
              <div className="space-y-2.5 text-[12px]">
                {productBreakdown.map((p) => (
                  <div key={p.name}>
                    <div className="flex justify-between font-semibold">
                      <span>{p.name}</span>
                      <span>{p.qty.toLocaleString("en-IN")} ({p.pct}%)</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F3E8FF]">
                      <div className="h-full bg-[#7E22CE]" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                ))}
                {productBreakdown.length === 0 && (
                  <p className="text-[#7C718D]">No warehouse stock recorded yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <AlertTriangle className="h-4 w-4 text-[#D97706]" /> Low Stock Alerts
              </h3>
              <div className="space-y-2 text-[12px]">
                {data.warehouseStock
                  .filter((w) => w.available_qty < 5000)
                  .slice(0, 4)
                  .map((w) => (
                    <div key={w.id} className="flex justify-between rounded-xl bg-[#FEF2F2] p-2.5 text-[#991B1B]">
                      <span><strong>{w.product_name}</strong> ({w.warehouse_name})</span>
                      <span className="font-bold">{w.available_qty.toLocaleString("en-IN")} pkts</span>
                    </div>
                  ))}
                {lowStockItems === 0 && (
                  <p className="py-4 text-center font-medium text-[#16A34A]">
                    ✓ All warehouse batches above minimum threshold.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Inventory Table + Warehouse Map */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-[#1E1633]">
                  Warehouse Inventory List ({filteredStock.length})
                </h3>
                <div className="flex gap-2">
                  <select
                    value={whFilter}
                    onChange={(e) => setWhFilter(e.target.value)}
                    className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
                  >
                    <option value="all">All Warehouses</option>
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.org_name}>{w.org_name}</option>
                    ))}
                  </select>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search product, batch..."
                      className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead>
                    <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                      <th className="py-2 pr-2">Batch No.</th>
                      <th className="py-2 pr-2">Product</th>
                      <th className="py-2 pr-2">Warehouse</th>
                      <th className="py-2 pr-2">Total</th>
                      <th className="py-2 pr-2">Available</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF9]">
                    {filteredStock.map((w) => (
                      <tr key={w.id}>
                        <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{w.batch_no}</td>
                        <td className="py-2.5 pr-2">{w.product_name}</td>
                        <td className="py-2.5 pr-2">{w.warehouse_name}</td>
                        <td className="py-2.5 pr-2">{w.total_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5 pr-2 font-bold text-[#16A34A]">{w.available_qty.toLocaleString("en-IN")}</td>
                        <td className="py-2.5">{w.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <MapPin className="h-4 w-4 text-[#7E22CE]" /> Warehouse Locations (OpenStreetMap)
              </h3>
              <OpenStreetMapView
                heightClass="h-52"
                markers={warehouses.map((w, idx) => ({
                  id: w.id,
                  label: `${w.org_name} (${w.district})`,
                  lat: 20.2961 + idx * 0.12,
                  lng: 85.8245 + idx * 0.08,
                  color: "#7E22CE",
                }))}
              />
            </div>
          </div>
        </>
      )}

      {subTab === "warehouses" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {warehouses.map((w) => {
            const whStock = data.warehouseStock
              .filter((s) => s.warehouse_org_id === w.id || s.warehouse_name === w.org_name)
              .reduce((sum, s) => sum + s.available_qty, 0);
            return (
              <div key={w.id} className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
                <p className="text-[15px] font-bold text-[#1E1633]">{w.org_name}</p>
                <p className="text-[12px] text-[#6E6182]">{w.district}, {w.state}</p>
                <p className="mt-3 text-[18px] font-extrabold text-[#5A155D]">
                  {whStock.toLocaleString("en-IN")} pkts
                </p>
                <p className="text-[11px] text-[#16A34A]">Available Stock</p>
              </div>
            );
          })}
        </div>
      )}

      {subTab === "movements" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Recent Purchase Orders & Supply Movements
          </h3>
          <div className="space-y-2 text-[12.5px]">
            {data.shipments.map((s) => (
              <div key={s.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-3">
                <span><strong>{s.shipment_no}</strong>: {s.product_name} ({s.quantity.toLocaleString("en-IN")}) — {s.origin_name} → {s.destination_name}</span>
                <span className="font-semibold text-[#7E22CE]">{s.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRANSFER STOCK MODAL */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleTransfer} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Transfer Stock Between Warehouses</h3>
              <button type="button" onClick={() => setShowTransferModal(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-xl bg-red-50 p-2.5 text-[12px] text-red-700">{error}</div>}
            <select value={stockId} onChange={(e) => setStockId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              {data.warehouseStock.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.warehouse_name} — {s.batch_no} ({s.available_qty} avail)
                </option>
              ))}
            </select>
            <select value={destWhId} onChange={(e) => setDestWhId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.org_name} ({w.district})</option>
              ))}
            </select>
            <input type="number" required value={transferQty} onChange={(e) => setTransferQty(e.target.value)} placeholder="Quantity" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowTransferModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy || data.warehouseStock.length === 0} className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">
                <Plus className="h-4 w-4" /> Transfer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

