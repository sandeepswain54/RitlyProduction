"use client";

import React, { useMemo, useState } from "react";
import { Download, PackageCheck, Truck } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface WarehousePickingModuleProps {
  org: OrganizationRecord;
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function WarehousePickingModule({
  org,
  data,
  runAction,
}: WarehousePickingModuleProps) {
  const [selectedLogisticsId, setSelectedLogisticsId] = useState("");
  const [busy, setBusy] = useState(false);

  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const myStock = useMemo(
    () =>
      data.warehouseStock.filter(
        (w) => !w.warehouse_org_id || w.warehouse_org_id === org.id
      ),
    [data.warehouseStock, org.id]
  );

  const pickLists = useMemo(
    () =>
      data.supplyRequests.filter((r) =>
        ["Allocated", "Pending", "In Transit", "Delivered"].includes(r.status)
      ),
    [data.supplyRequests]
  );

  const packedCount = pickLists.filter((p) =>
    ["In Transit", "Delivered"].includes(p.status)
  ).length;
  const pendingPackCount = pickLists.filter((p) =>
    ["Pending", "Allocated"].includes(p.status)
  ).length;
  const itemsToPick = pickLists.reduce((s, p) => s + p.quantity, 0);
  const progressPct =
    pickLists.length > 0 ? Math.round((packedCount / pickLists.length) * 100) : 100;

  const handlePackAndDispatch = async (reqId: string) => {
    const req = pickLists.find((r) => r.id === reqId);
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

  const downloadLabel = (r: SupplyChainState["supplyRequests"][number]) => {
    const txt = [
      `WAREHOUSE PACKING LABEL`,
      `Pick / Request No: ${r.request_no}`,
      `From: ${org.org_name}`,
      `To: ${r.requester_name} (${r.district})`,
      `Product: ${r.product_name}`,
      `Quantity: ${r.quantity} packets`,
      `Status: ${r.status}`,
    ].join("\n");
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Label-${r.request_no}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Pick Lists</p>
          <p className="mt-1 text-[22px] font-extrabold">{pickLists.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Items to Pick</p>
          <p className="mt-1 text-[22px] font-extrabold">{itemsToPick.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Packed & Dispatched</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{packedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Pending Packing</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#D97706]">{pendingPackCount}</p>
        </div>
      </div>

      {/* Pick & Pack Progress + Assign Logistics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Pick & Pack Progress</h3>
          <div className="flex items-center justify-between gap-4">
            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-[10px] border-[#7E22CE] text-center">
              <span className="text-[16px] font-extrabold">{progressPct}%</span>
              <span className="text-[9px] text-[#6E6182]">Completed</span>
            </div>
            <div className="flex-1 space-y-2 text-[12.5px]">
              <div className="flex justify-between"><span>Packed</span><strong>{packedCount}</strong></div>
              <div className="flex justify-between"><span>Pending</span><strong>{pendingPackCount}</strong></div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7 flex flex-col justify-between">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1E1633]">Assign Logistics Partner for Packing Dispatch</h3>
            <p className="mt-1 text-[12px] text-[#6E6182]">
              Select a verified Logistics Partner before clicking Pack & Dispatch on any pick list below.
            </p>
          </div>
          <select
            value={selectedLogisticsId}
            onChange={(e) => setSelectedLogisticsId(e.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
          >
            <option value="">Auto-assign Logistics Partner</option>
            {logisticsPartners.map((lp) => (
              <option key={lp.id} value={lp.id}>{lp.org_name} ({lp.district})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pick Lists Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
          <PackageCheck className="h-4 w-4 text-[#7E22CE]" /> Pick Lists ({pickLists.length})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Pick / Request No.</th>
                <th className="py-2 pr-3">Institution / District</th>
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Pick Qty</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {pickLists.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{r.request_no}</td>
                  <td className="py-2.5 pr-3">{r.requester_name} ({r.district})</td>
                  <td className="py-2.5 pr-3">{r.product_name}</td>
                  <td className="py-2.5 pr-3">{r.quantity.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[#7E22CE]">{r.status}</td>
                  <td className="py-2.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => downloadLabel(r)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6EE] px-2.5 py-1 text-[11px] font-semibold text-[#3C2B54]"
                    >
                      <Download className="h-3 w-3" /> Label
                    </button>
                    {r.status === "Pending" || r.status === "Allocated" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePackAndDispatch(r.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#7E22CE] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        <Truck className="h-3 w-3" /> Pack & Dispatch
                      </button>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#16A34A]">✓ Packed</span>
                    )}
                  </td>
                </tr>
              ))}
              {pickLists.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-[#7C718D]">No pick lists yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

