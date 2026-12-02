"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Truck, X } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";

interface DispatchDeliveryModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function DispatchDeliveryModule({
  data,
  runAction,
}: DispatchDeliveryModuleProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [selectedPoId, setSelectedPoId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [dispatchQty, setDispatchQty] = useState("5000");
  const [selectedLogisticsId, setSelectedLogisticsId] = useState("");
  const [vehicleNo, setVehicleNo] = useState("OD-02-AB-1024");
  const [driverName, setDriverName] = useState("Suresh Mohanty");

  const [nowTs] = useState(() => Date.now());

  const eligibleOrders = useMemo(
    () =>
      data.orders.filter((o) =>
        ["New", "Accepted", "In Progress", "In Production", "Ready for Dispatch"].includes(o.status)
      ),
    [data.orders]
  );

  // Only quality-approved, non-expired batches with available_qty > 0
  const eligibleBatches = useMemo(
    () =>
      data.batches.filter(
        (b) =>
          b.quality_status === "Approved" &&
          b.available_qty > 0 &&
          new Date(b.expiry_date).getTime() >= nowTs - 86400000
      ),
    [data.batches, nowTs]
  );

  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const handleOpenCreate = () => {
    setError("");
    if (eligibleOrders.length > 0) setSelectedPoId(eligibleOrders[0].id);
    if (eligibleBatches.length > 0) setSelectedBatchId(eligibleBatches[0].id);
    setShowCreateModal(true);
  };

  const handleCreateDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const po = data.orders.find((o) => o.id === selectedPoId);
    const batch = eligibleBatches.find((b) => b.id === selectedBatchId);
    const lp = logisticsPartners.find((p) => p.id === selectedLogisticsId);

    if (!po || !batch) {
      setError("Please select an eligible order and a quality-approved batch.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await runAction("create_dispatch", {
        po_id: po.id,
        po_number: po.po_number,
        batch_id: batch.id,
        quantity: Number(dispatchQty),
        origin_name: `${data.company?.org_name || "Factory"} (${data.company?.district || "Bhubaneswar"})`,
        destination_name: po.warehouse_name || po.buyer_name,
        warehouse_org_id: po.warehouse_org_id,
        logistics_org_id: lp?.id || null,
        logistics_name: lp?.org_name || "Assigned Logistics Partner",
        vehicle_no: vehicleNo,
        driver_name: driverName,
      });
      setShowCreateModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Dispatch failed.");
    } finally {
      setBusy(false);
    }
  };

  const downloadChallan = (s: CompanyPortalData["shipments"][number]) => {
    const content = [
      `RITLYPRODUCTION DELIVERY CHALLAN`,
      `Shipment No: ${s.shipment_no}`,
      `Order Ref: ${s.reference_no}`,
      `Product: ${s.product_name}`,
      `Quantity: ${s.quantity} packets`,
      `From: ${s.origin_name}`,
      `To: ${s.destination_name}`,
      `Logistics: ${s.logistics_name} (${s.vehicle_no})`,
      `Status: ${s.status}`,
      `e-POD: ${s.pod_note || "Pending"}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Challan-${s.shipment_no}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const delivered = data.shipments.filter((s) => s.status === "Delivered").length;
  const inTransit = data.shipments.filter((s) => ["Dispatched", "Picked Up", "In Transit"].includes(s.status)).length;
  const delayed = data.shipments.filter((s) => s.status === "Delayed").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Dispatch & Delivery Management
        </h2>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Dispatch
        </button>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Total Shipments</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.shipments.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Delivered</p>
          <p className="mt-1 text-[22px] font-extrabold">{delivered}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">In Transit</p>
          <p className="mt-1 text-[22px] font-extrabold">{inTransit}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Delayed</p>
          <p className="mt-1 text-[22px] font-extrabold">{delayed}</p>
        </div>
      </div>

      {/* Shipments Table + Live Map */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Shipments ({data.shipments.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">Shipment</th>
                  <th className="py-2 pr-2">Order</th>
                  <th className="py-2 pr-2">Destination</th>
                  <th className="py-2 pr-2">Qty</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2 text-right">Challan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.shipments.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{s.shipment_no}</td>
                    <td className="py-2.5 pr-2">{s.reference_no}</td>
                    <td className="py-2.5 pr-2">{s.destination_name}</td>
                    <td className="py-2.5 pr-2">{s.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-2 font-semibold text-[#16A34A]">{s.status}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => downloadChallan(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6EE] px-2 py-1 text-[11px] font-semibold text-[#5A155D]"
                      >
                        <Download className="h-3 w-3" /> Challan
                      </button>
                    </td>
                  </tr>
                ))}
                {data.shipments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#7C718D]">
                      No dispatches created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 flex items-center gap-2 text-[15px] font-bold text-[#1E1633]">
            <Truck className="h-4 w-4 text-[#7E22CE]" /> Live Shipment Tracking (OpenStreetMap)
          </h3>
          <OpenStreetMapView
            markers={data.shipments.flatMap((s) => [
              { id: `${s.id}-o`, label: s.origin_name, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
              { id: `${s.id}-d`, label: s.destination_name, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
            ])}
            routes={data.shipments.map((s) => ({
              from: [s.origin_lat, s.origin_lng],
              to: [s.dest_lat, s.dest_lng],
            }))}
          />
        </div>
      </div>

      {/* CREATE DISPATCH MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateDispatch} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Create Dispatch</h3>
              <button type="button" onClick={() => setShowCreateModal(false)}><X className="h-5 w-5" /></button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Select Eligible Order *</label>
                <select value={selectedPoId} onChange={(e) => setSelectedPoId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  {eligibleOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.po_number} — {o.buyer_name} ({o.quantity.toLocaleString("en-IN")} pkts)
                    </option>
                  ))}
                  {eligibleOrders.length === 0 && <option value="">No eligible orders</option>}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">
                  Select Quality-Approved, Non-Expired Batch *
                </label>
                <select value={selectedBatchId} onChange={(e) => setSelectedBatchId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  {eligibleBatches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batch_no} — {b.product_name} (Avail: {b.available_qty.toLocaleString("en-IN")})
                    </option>
                  ))}
                  {eligibleBatches.length === 0 && <option value="">No quality-approved batches available</option>}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Dispatch Quantity *</label>
                  <input type="number" required value={dispatchQty} onChange={(e) => setDispatchQty(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Logistics Partner</label>
                  <select value={selectedLogisticsId} onChange={(e) => setSelectedLogisticsId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                    <option value="">Auto-assign</option>
                    {logisticsPartners.map((lp) => (
                      <option key={lp.id} value={lp.id}>{lp.org_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Vehicle Number</label>
                  <input value={vehicleNo} onChange={(e) => setVehicleNo(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Driver Name</label>
                  <input value={driverName} onChange={(e) => setDriverName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreateModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy || eligibleOrders.length === 0 || eligibleBatches.length === 0} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50">
                {busy ? "Dispatching..." : "Confirm Dispatch"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

