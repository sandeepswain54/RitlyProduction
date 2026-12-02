"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Bell, Layers, Plus, Search, X } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import { ExcelImportButton } from "@/components/shared/ExcelImportButton";

interface InventoryModuleProps {
  data: CompanyPortalData;
  refresh: () => void;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function InventoryModule({
  data,
  refresh,
  runAction,
}: InventoryModuleProps) {
  const [subTab, setSubTab] = useState<"summary" | "movements">("summary");
  const [search, setSearch] = useState("");
  const [productFilter, setProductFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdjModal, setShowAdjModal] = useState(false);
  const [batchId, setBatchId] = useState("");
  const [txType, setTxType] = useState("Damage Adjustment");
  const [qty, setQty] = useState("100");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [nowTs] = useState(() => Date.now());

  const totalStock = data.batches.reduce((s, b) => s + b.quantity, 0);
  const availableStock = data.batches.reduce((s, b) => s + b.available_qty, 0);
  const dispatchedStock = data.batches.reduce((s, b) => s + b.dispatched_qty, 0);

  const nearExpiryBatches = useMemo(
    () =>
      data.batches.filter((b) => {
        const d = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
        return d >= 0 && d <= 60 && b.available_qty > 0;
      }),
    [data.batches, nowTs]
  );

  const expiredBatches = useMemo(
    () =>
      data.batches.filter(
        (b) => new Date(b.expiry_date).getTime() < nowTs && b.available_qty > 0
      ),
    [data.batches, nowTs]
  );

  const nearExpiryStock = nearExpiryBatches.reduce((s, b) => s + b.available_qty, 0);
  const expiredStock = expiredBatches.reduce((s, b) => s + b.available_qty, 0);

  const filteredBatches = useMemo(() => {
    return data.batches.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        b.batch_no.toLowerCase().includes(q) ||
        b.product_name.toLowerCase().includes(q);
      const matchProd = productFilter === "all" || b.product_name === productFilter;
      const d = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "available" && b.available_qty > 0 && d > 60) ||
        (statusFilter === "near_expiry" && d >= 0 && d <= 60) ||
        (statusFilter === "expired" && d < 0);
      return matchSearch && matchProd && matchStatus;
    });
  }, [data.batches, search, productFilter, statusFilter, nowTs]);

  const productBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    data.batches.forEach((b) => {
      map[b.product_name] = (map[b.product_name] || 0) + b.available_qty;
    });
    const total = Math.max(availableStock, 1);
    return Object.entries(map).map(([name, qtyVal]) => ({
      name,
      qty: qtyVal,
      pct: Math.round((qtyVal / total) * 100),
    }));
  }, [data.batches, availableStock]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await runAction("record_stock_movement", {
        batch_id: batchId || data.batches[0]?.id,
        transaction_type: txType,
        quantity: Number(qty),
        remarks,
      });
      setShowAdjModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Adjustment failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("summary")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "summary"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            <Layers className="h-4 w-4" /> Stock Summary & Batches
          </button>
          <button
            type="button"
            onClick={() => setSubTab("movements")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "movements"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            Stock Movements ({data.stockMovements.length})
          </button>
        </div>

        <div className="flex gap-2">
          <ExcelImportButton onImportComplete={refresh} />
          <button
            type="button"
            onClick={() => {
              if (data.batches.length > 0) setBatchId(data.batches[0].id);
              setError("");
              setShowAdjModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Adjust Stock
          </button>
        </div>
      </div>

      {/* 5 Stock KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Total Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{totalStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Available Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{availableStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Dispatched</p>
          <p className="mt-1 text-[22px] font-extrabold">{dispatchedStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Near Expiry</p>
          <p className="mt-1 text-[22px] font-extrabold">{nearExpiryStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Expired</p>
          <p className="mt-1 text-[22px] font-extrabold">{expiredStock.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {subTab === "summary" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Inventory by Batch Table */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Inventory by Batch ({filteredBatches.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                  className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
                >
                  <option value="all">All Products</option>
                  {data.products.map((p) => (
                    <option key={p.id} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Batch..."
                    className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                  />
                </div>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-2 text-[11px] font-semibold">
              {[
                { id: "all", label: `All (${data.batches.length})` },
                { id: "available", label: "Available" },
                { id: "near_expiry", label: `Near Expiry (${nearExpiryBatches.length})` },
                { id: "expired", label: `Expired (${expiredBatches.length})` },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setStatusFilter(p.id)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === p.id ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-2">Batch No.</th>
                    <th className="py-2 pr-2">Product</th>
                    <th className="py-2 pr-2">Expiry</th>
                    <th className="py-2 pr-2">Total</th>
                    <th className="py-2 pr-2">Available</th>
                    <th className="py-2">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {filteredBatches.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{b.batch_no}</td>
                      <td className="py-2.5 pr-2">{b.product_name}</td>
                      <td className="py-2.5 pr-2">{b.expiry_date}</td>
                      <td className="py-2.5 pr-2">{b.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-2 font-bold text-[#16A34A]">{b.available_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5">{b.unit_location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: Stock by Product + Inventory Alerts */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
                Stock by Product
              </h3>
              <div className="space-y-2.5 text-[12px]">
                {productBreakdown.map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between font-semibold">
                      <span>{item.name}</span>
                      <span>{item.qty.toLocaleString("en-IN")} ({item.pct}%)</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F1EAF7]">
                      <div className="h-full bg-[#7E22CE]" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
                {productBreakdown.length === 0 && (
                  <p className="text-[#7C718D]">No available stock yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <Bell className="h-4 w-4 text-[#D97706]" /> Inventory Alerts
              </h3>
              <div className="space-y-2 text-[12px]">
                {nearExpiryBatches.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#FEF3C7] p-2.5 text-[#92400E]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {nearExpiryBatches.length} batches near expiry ({nearExpiryStock.toLocaleString("en-IN")} pkts)
                    </span>
                  </div>
                )}
                {expiredBatches.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl bg-[#FEE2E2] p-2.5 text-[#991B1B]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {expiredBatches.length} batch expired ({expiredStock.toLocaleString("en-IN")} pkts)
                    </span>
                  </div>
                )}
                {nearExpiryBatches.length === 0 && expiredBatches.length === 0 && (
                  <p className="text-[#16A34A] font-medium">✓ No expiry or low-stock alerts.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15.5px] font-bold text-[#1E1633]">
            Stock Movement History ({data.stockMovements.length} transactions)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Batch No.</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Transaction Type</th>
                  <th className="py-2 pr-3">Quantity</th>
                  <th className="py-2 pr-3">Ref No.</th>
                  <th className="py-2">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.stockMovements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 text-[#6E6182]">
                      {new Date(m.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{m.batch_no}</td>
                    <td className="py-2.5 pr-3">{m.product_name}</td>
                    <td className="py-2.5 pr-3 font-semibold">{m.transaction_type}</td>
                    <td className={`py-2.5 pr-3 font-bold ${m.quantity >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
                      {m.quantity >= 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="py-2.5 pr-3">{m.reference_number}</td>
                    <td className="py-2.5 text-[#5E5272]">{m.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STOCK ADJUSTMENT MODAL */}
      {showAdjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdjust} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Record Stock Transaction</h3>
              <button type="button" onClick={() => setShowAdjModal(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-xl bg-red-50 p-2.5 text-[12px] text-red-700">{error}</div>}
            <select value={batchId} onChange={(e) => setBatchId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              {data.batches.map((b) => (
                <option key={b.id} value={b.id}>{b.batch_no} — {b.product_name} (Avail: {b.available_qty})</option>
              ))}
            </select>
            <select value={txType} onChange={(e) => setTxType(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Return</option>
              <option>Damage Adjustment</option>
              <option>Expiry Adjustment</option>
              <option>Manual Correction</option>
            </select>
            <input type="number" required value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantity" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Reason / Remarks" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAdjModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save Transaction</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
