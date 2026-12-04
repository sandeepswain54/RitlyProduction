"use client";

import React, { useMemo, useState } from "react";
import { ArrowDownToLine, CheckCircle2, Plus, Search, X } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";
import type { OrgOperationsState } from "@/hooks/useOrgOperations";

interface WarehouseInwardModuleProps {
  org: OrganizationRecord;
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
  ops?: OrgOperationsState;
  runOp?: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function WarehouseInwardModule({
  org,
  data,
  runAction,
  ops,
  runOp,
}: WarehouseInwardModuleProps) {
  const [subTab, setSubTab] = useState<"all" | "pending" | "verified">("all");
  const [productFilter, setProductFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showGrnModal, setShowGrnModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedReceiverId, setSelectedReceiverId] = useState("");
  const [assignMsg, setAssignMsg] = useState("");

  const receivingStaff = useMemo(
    () =>
      (ops?.employees ?? []).filter(
        (e) => e.is_active && (e.role === "Receiving Operator" || e.role === "Inventory Operator")
      ),
    [ops?.employees]
  );

  const [batchNo, setBatchNo] = useState("GRN-2026-001");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("20000");
  const [aisle, setAisle] = useState("Aisle A-01");

  const myStock = useMemo(
    () =>
      data.warehouseStock.filter(
        (w) => !w.warehouse_org_id || w.warehouse_org_id === org.id
      ),
    [data.warehouseStock, org.id]
  );

  const pendingPOs = useMemo(
    () =>
      data.purchaseOrders.filter((po) =>
        ["New", "In Progress", "In Transit"].includes(po.status)
      ),
    [data.purchaseOrders]
  );

  const incomingDispatches = useMemo(
    () => data.shipments.filter((s) => s.status !== "Delivered"),
    [data.shipments]
  );

  const filteredStock = useMemo(() => {
    return myStock.filter((w) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        w.batch_no.toLowerCase().includes(q) ||
        w.product_name.toLowerCase().includes(q);
      const matchProd = productFilter === "all" || w.product_name === productFilter;
      return matchSearch && matchProd;
    });
  }, [myStock, search, productFilter]);

  const totalQty = myStock.reduce((s, w) => s + w.total_qty, 0);

  const handleCreateGrn = async (e: React.FormEvent) => {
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
      setBatchNo(`GRN-2026-${Math.floor(100 + Math.random() * 899)}`);
      setShowGrnModal(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "Inward Receipts" },
            { id: "pending", label: `Pending Incoming (${incomingDispatches.length + pendingPOs.length})` },
            { id: "verified", label: `Verified Receipts (${myStock.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as "all" | "pending" | "verified")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
                subTab === t.id
                  ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                  : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
              }`}
            >
              <ArrowDownToLine className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowGrnModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create GRN (Receive Stock)
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Receipts</p>
          <p className="mt-1 text-[22px] font-extrabold">{myStock.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Quantity</p>
          <p className="mt-1 text-[22px] font-extrabold">{totalQty.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Pending Incoming</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#D97706]">
            {incomingDispatches.length + pendingPOs.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Verified</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{myStock.length}</p>
        </div>
      </div>

      {subTab === "pending" ? (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              Incoming Company Dispatches ({incomingDispatches.length}) & POs ({pendingPOs.length})
            </h3>
            {receivingStaff.length > 0 && (
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-semibold text-[#6E6182]">Assign to:</span>
                <select
                  value={selectedReceiverId || receivingStaff[0]?.id || ""}
                  onChange={(e) => setSelectedReceiverId(e.target.value)}
                  className="h-8 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
                >
                  {receivingStaff.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.role})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {assignMsg && (
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-[12px] font-semibold text-[#15803D]">
              {assignMsg}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">PO No.</th>
                  <th className="py-2 pr-3">Manufacturer</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Quantity</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Assign Receiving Operator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {incomingDispatches.map((s) => (
                  <tr key={`shp-${s.id}`} className="bg-[#FCF9FF]">
                    <td className="py-2.5 pr-3 font-bold text-[#7E22CE]">
                      {s.shipment_no}
                      <span className="ml-1.5 rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-bold">
                        Dispatched
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">{s.origin_name}</td>
                    <td className="py-2.5 pr-3">{s.product_name}</td>
                    <td className="py-2.5 pr-3">{s.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#15803D]">{s.status}</td>
                    <td className="py-2.5 text-right">
                      {runOp && receivingStaff.length > 0 ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            const targetId = selectedReceiverId || receivingStaff[0]?.id;
                            const emp = receivingStaff.find((e) => e.id === targetId);
                            if (!targetId) return;
                            setBusy(true);
                            try {
                              await runOp("create_task", {
                                assigned_to_employee_id: targetId,
                                task_type: "Goods Receiving",
                                title: `Receive ${s.product_name} (${s.shipment_no})`,
                                reference_no: s.shipment_no,
                                location: org.org_name,
                                target_qty: s.quantity,
                                instructions: `Scan batch QR for shipment ${s.shipment_no} from ${s.origin_name} and confirm GRN.`,
                              });
                              setAssignMsg(
                                `Assigned ${s.shipment_no} to ${emp?.full_name || "Receiving Operator"} (sent to Mobile)!`
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="rounded-lg bg-[#7E22CE] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#6B21A8]"
                        >
                          Assign to Mobile
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#7C718D]">Add Receiving Operator first</span>
                      )}
                    </td>
                  </tr>
                ))}
                {pendingPOs.map((po) => (
                  <tr key={po.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{po.po_number}</td>
                    <td className="py-2.5 pr-3">{po.manufacturer_name}</td>
                    <td className="py-2.5 pr-3">{po.product_name}</td>
                    <td className="py-2.5 pr-3">{po.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#7E22CE]">{po.status}</td>
                    <td className="py-2.5 text-right">
                      {runOp && receivingStaff.length > 0 ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            const targetId = selectedReceiverId || receivingStaff[0]?.id;
                            const emp = receivingStaff.find((e) => e.id === targetId);
                            if (!targetId) return;
                            setBusy(true);
                            try {
                              await runOp("create_task", {
                                assigned_to_employee_id: targetId,
                                task_type: "Goods Receiving",
                                title: `Receive ${po.product_name} (${po.po_number})`,
                                reference_no: po.po_number,
                                location: org.org_name,
                                target_qty: po.quantity,
                                instructions: `Scan batch QR for ${po.po_number} from ${po.manufacturer_name} and confirm GRN.`,
                              });
                              setAssignMsg(
                                `Assigned ${po.po_number} to ${emp?.full_name || "Receiving Operator"} (synced to mobile)!`
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="rounded-lg bg-[#7E22CE] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#6B21A8]"
                        >
                          Assign to Mobile
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#7C718D]">Add Receiving Operator first</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              GRN & Inward Receipts ({filteredStock.length})
            </h3>
            <div className="flex gap-2">
              <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
                <option value="all">All Products</option>
                <option>Sanitary Pads</option>
                <option>Reusable Cloth Pads</option>
                <option>Menstrual Cups</option>
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Batch / GRN..." className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]" />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Batch / GRN No.</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Received Qty</th>
                  <th className="py-2 pr-3">Aisle Location</th>
                  <th className="py-2 pr-3">Receipt Date</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredStock.map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{w.batch_no}</td>
                    <td className="py-2.5 pr-3">{w.product_name}</td>
                    <td className="py-2.5 pr-3">{w.total_qty.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-3">{w.aisle_location}</td>
                    <td className="py-2.5 pr-3">{new Date(w.created_at).toLocaleDateString("en-IN")}</td>
                    <td className="py-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredStock.length === 0 && (
                  <tr><td colSpan={6} className="py-8 text-center text-[#7C718D]">No inward receipts yet. Click + Create GRN to receive stock.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showGrnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateGrn} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Create GRN (Goods Receipt Note)</h3>
              <button type="button" onClick={() => setShowGrnModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required value={batchNo} onChange={(e) => setBatchNo(e.target.value)} placeholder="GRN / Batch No." className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Sanitary Pads</option>
              <option>Reusable Cloth Pads</option>
              <option>Menstrual Cups</option>
              <option>Others</option>
            </select>
            <input required type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Received Quantity" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required value={aisle} onChange={(e) => setAisle(e.target.value)} placeholder="Aisle / Bin (e.g., Aisle A-01)" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowGrnModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save GRN</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

