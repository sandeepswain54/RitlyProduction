"use client";

import React, { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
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

  const nearExpiryStock = useMemo(
    () =>
      data.batches
        .filter((b) => {
          const d = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
          return d >= 0 && d <= 60;
        })
        .reduce((s, b) => s + b.available_qty, 0),
    [data.batches, nowTs]
  );

  const expiredStock = useMemo(
    () =>
      data.batches
        .filter((b) => new Date(b.expiry_date).getTime() < nowTs)
        .reduce((s, b) => s + b.available_qty, 0),
    [data.batches, nowTs]
  );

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Transaction-Based Inventory & Stock Ledger
        </h2>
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
          <p className="text-[11.5px] font-medium text-[#5E5272]">Total Produced</p>
          <p className="mt-1 text-[22px] font-extrabold">{totalStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Available Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{availableStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Dispatched Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{dispatchedStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Near Expiry (≤60d)</p>
          <p className="mt-1 text-[22px] font-extrabold">{nearExpiryStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Expired Stock</p>
          <p className="mt-1 text-[22px] font-extrabold">{expiredStock.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {/* Stock Movement Ledger */}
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
                  <td
                    className={`py-2.5 pr-3 font-bold ${
                      m.quantity >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                    }`}
                  >
                    {m.quantity >= 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td className="py-2.5 pr-3">{m.reference_number}</td>
                  <td className="py-2.5 text-[#5E5272]">{m.remarks}</td>
                </tr>
              ))}
              {data.stockMovements.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                    No stock movements recorded yet. Register a batch or dispatch an order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
                <option key={b.id} value={b.id}>
                  {b.batch_no} — {b.product_name} (Avail: {b.available_qty})
                </option>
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

