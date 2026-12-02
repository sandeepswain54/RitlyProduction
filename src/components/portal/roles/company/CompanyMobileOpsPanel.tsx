"use client";

import React, { useState } from "react";
import { ClipboardCheck, ClipboardList, Plus, ShieldCheck, Truck } from "lucide-react";
import type { CompanyOperationsState } from "@/hooks/useCompanyOperations";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";

export function CompanyMobileOpsPanel({
  section,
  data,
  ops,
  runOp,
}: {
  section: "production" | "quality" | "dispatch" | "reports";
  data: CompanyPortalData;
  ops: CompanyOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);

  // Production Task State
  const operators = ops.employees.filter((e) => e.role === "Production Operator" && e.is_active);
  const [opId, setOpId] = useState(operators[0]?.id || "");
  const [prodId, setProdId] = useState(data.products[0]?.id || "");
  const [targetQty, setTargetQty] = useState("5000");
  const [shift, setShift] = useState("Morning");
  const [targetDate, setTargetDate] = useState("2026-12-20");

  // QC Template State
  const [tplProdName, setTplProdName] = useState(data.products[0]?.name || "Sanitary Pads (Regular)");
  const [dimSpec, setDimSpec] = useState("Standard length & thickness (+/-2mm)");
  const [absSpec, setAbsSpec] = useState("ISO absorbency pass, zero leakage");
  const [matSpec, setMatSpec] = useState("Medical-grade non-woven top sheet");
  const [packSpec, setPackSpec] = useState("Hermetic seal & batch stamp");

  // Dispatch Assignment State
  const dispatchers = ops.employees.filter((e) => e.role === "Dispatch Staff" && e.is_active);
  const [dispEmpId, setDispEmpId] = useState(dispatchers[0]?.id || "");
  const [orderId, setOrderId] = useState(data.orders[0]?.id || "");

  const handleAssignProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenEmp = opId || operators[0]?.id;
    const prod = data.products.find((p) => p.id === (prodId || data.products[0]?.id));
    if (!chosenEmp || !prod) return;
    setBusy(true);
    try {
      await runOp("create_production_task", {
        assigned_to_employee_id: chosenEmp,
        product_id: prod.id,
        product_name: prod.name,
        product_code: prod.sku || "",
        manufacturing_unit: data.units[0]?.unit_name || "Main Plant",
        shift,
        target_qty: Number(targetQty) || 1000,
        target_date: targetDate,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAddQcTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runOp("create_qc_template", {
        product_name: tplProdName,
        dimensions_spec: dimSpec,
        absorbency_spec: absSpec,
        material_spec: matSpec,
        packaging_spec: packSpec,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAssignDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenEmp = dispEmpId || dispatchers[0]?.id;
    const ord = data.orders.find((o) => o.id === (orderId || data.orders[0]?.id));
    if (!chosenEmp || !ord) return;
    setBusy(true);
    try {
      await runOp("create_dispatch_assignment", {
        assigned_to_employee_id: chosenEmp,
        order_id: ord.id,
        po_number: ord.po_number,
        buyer_name: ord.buyer_name,
        product_name: ord.product_name,
        requested_qty: ord.quantity,
      });
    } finally {
      setBusy(false);
    }
  };

  if (section === "production") {
    return (
      <div className="mt-6 space-y-5 rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#7E22CE]" />
          <h3 className="text-[15.5px] font-bold text-[#1E1633]">
            Mobile Production Plans & Daily Operator Submissions
          </h3>
        </div>

        <form onSubmit={handleAssignProduction} className="grid gap-3 rounded-xl bg-[#FAF8FC] p-4 sm:grid-cols-5">
          <select
            value={opId || operators[0]?.id || ""}
            onChange={(e) => setOpId(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          >
            {operators.length === 0 && <option value="">No Production Operators</option>}
            {operators.map((op) => (
              <option key={op.id} value={op.id}>{op.full_name}</option>
            ))}
          </select>
          <select
            value={prodId || data.products[0]?.id || ""}
            onChange={(e) => setProdId(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          >
            {data.products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <input
            type="number"
            value={targetQty}
            onChange={(e) => setTargetQty(e.target.value)}
            placeholder="Target Qty"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          >
            <option value="Morning">Morning Shift</option>
            <option value="Evening">Evening Shift</option>
            <option value="Night">Night Shift</option>
          </select>
          <button
            type="submit"
            disabled={busy || operators.length === 0 || data.products.length === 0}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Assign Plan
          </button>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px] sm:col-span-2"
          />
        </form>

        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Assigned Production Tasks ({ops.productionTasks.length})
            </h4>
            <div className="space-y-2">
              {ops.productionTasks.slice(0, 6).map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <div>
                    <p className="font-bold text-[#1E1633]">{t.task_code} — {t.product_name}</p>
                    <p className="text-[#6E6182]">Operator: {t.assigned_to_name} • Target: {t.target_qty} • Produced: {t.produced_qty}</p>
                  </div>
                  <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">{t.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Mobile Production Records ({ops.productionRecords.length})
            </h4>
            <div className="space-y-2">
              {ops.productionRecords.slice(0, 6).map((r) => (
                <div key={r.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{r.batch_no} — {r.product_name}</p>
                  <p className="text-[#6E6182]">
                    By {r.employee_name} ({r.shift}) • Actual: <strong>{r.actual_qty}</strong> • Rejected: {r.rejected_qty}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === "quality") {
    return (
      <div className="mt-6 space-y-4 rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#7E22CE]" />
          <h3 className="text-[15.5px] font-bold text-[#1E1633]">
            Product-Specific QC Test Templates (Synced to QC Inspector Mobile App)
          </h3>
        </div>
        <form onSubmit={handleAddQcTemplate} className="grid gap-3 rounded-xl bg-[#FAF8FC] p-4 sm:grid-cols-3">
          <input
            required
            value={tplProdName}
            onChange={(e) => setTplProdName(e.target.value)}
            placeholder="Product Name"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <input
            value={dimSpec}
            onChange={(e) => setDimSpec(e.target.value)}
            placeholder="Dimensions Spec"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <input
            value={absSpec}
            onChange={(e) => setAbsSpec(e.target.value)}
            placeholder="Absorbency Spec"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <input
            value={matSpec}
            onChange={(e) => setMatSpec(e.target.value)}
            placeholder="Material Quality Spec"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <input
            value={packSpec}
            onChange={(e) => setPackSpec(e.target.value)}
            placeholder="Sealing & Packaging Spec"
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#7E22CE] px-3 py-2 text-[12.5px] font-semibold text-white"
          >
            + Save QC Template
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          {ops.qcTemplates.map((tpl) => (
            <div key={tpl.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12px]">
              <p className="font-bold text-[#1E1633]">{tpl.product_name}</p>
              <p className="mt-1 text-[#6E6182]">Dimensions: {tpl.dimensions_spec}</p>
              <p className="text-[#6E6182]">Absorbency: {tpl.absorbency_spec}</p>
              <p className="text-[#6E6182]">Material: {tpl.material_spec}</p>
              <p className="text-[#6E6182]">Packaging: {tpl.packaging_spec}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "dispatch") {
    return (
      <div className="mt-6 space-y-4 rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-[#7E22CE]" />
          <h3 className="text-[15.5px] font-bold text-[#1E1633]">
            Dispatch Staff Assignments & Mobile Dispatch Tracking
          </h3>
        </div>
        <form onSubmit={handleAssignDispatch} className="grid gap-3 rounded-xl bg-[#FAF8FC] p-4 sm:grid-cols-3">
          <select
            value={dispEmpId || dispatchers[0]?.id || ""}
            onChange={(e) => setDispEmpId(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          >
            {dispatchers.length === 0 && <option value="">No Dispatch Staff</option>}
            {dispatchers.map((d) => (
              <option key={d.id} value={d.id}>{d.full_name}</option>
            ))}
          </select>
          <select
            value={orderId || data.orders[0]?.id || ""}
            onChange={(e) => setOrderId(e.target.value)}
            className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
          >
            {data.orders.map((o) => (
              <option key={o.id} value={o.id}>{o.po_number} — {o.buyer_name} ({o.quantity})</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy || dispatchers.length === 0 || data.orders.length === 0}
            className="rounded-xl bg-[#7E22CE] px-3 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50"
          >
            + Assign to Dispatch Staff
          </button>
        </form>

        <div className="space-y-2">
          {ops.dispatchAssignments.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
              <div>
                <p className="font-bold text-[#1E1633]">{d.assignment_code} — {d.po_number} ({d.buyer_name})</p>
                <p className="text-[#6E6182]">
                  Staff: {d.assigned_to_name} • {d.product_name} ({d.requested_qty})
                  {d.shipment_no ? ` • Shipment: ${d.shipment_no} • Vehicle: ${d.vehicle_no}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {d.proof_url && (
                  <a href={d.proof_url} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-[#7E22CE] underline">
                    Dispatch Proof ↗
                  </a>
                )}
                <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">
                  {d.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Reports & Analytics summary for mobile staff
  const totalProduced = ops.productionRecords.reduce((s, r) => s + r.actual_qty, 0);
  const totalRejected = ops.productionRecords.reduce((s, r) => s + r.rejected_qty, 0);
  const approvedBatches = data.batches.filter((b) => b.quality_status === "Approved").length;
  const rejectedBatches = data.batches.filter((b) => b.quality_status === "Rejected").length;

  return (
    <div className="mt-6 rounded-2xl border border-[#EFE9F5] bg-white p-5">
      <div className="mb-3 flex items-center gap-2">
        <ClipboardCheck className="h-5 w-5 text-[#7E22CE]" />
        <h3 className="text-[15.5px] font-bold text-[#1E1633]">
          Employee-Wise Production, QC & Dispatch Performance
        </h3>
      </div>
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-[#FAF8FC] p-3">
          <p className="text-[11px] font-semibold text-[#6E6182]">Mobile Units Produced</p>
          <p className="text-xl font-extrabold text-[#1E1633]">{totalProduced}</p>
        </div>
        <div className="rounded-xl bg-[#FAF8FC] p-3">
          <p className="text-[11px] font-semibold text-[#6E6182]">Production Rejects</p>
          <p className="text-xl font-extrabold text-[#DC2626]">{totalRejected}</p>
        </div>
        <div className="rounded-xl bg-[#FAF8FC] p-3">
          <p className="text-[11px] font-semibold text-[#6E6182]">QC Approved / Rejected</p>
          <p className="text-xl font-extrabold text-[#15803D]">{approvedBatches} / {rejectedBatches}</p>
        </div>
        <div className="rounded-xl bg-[#FAF8FC] p-3">
          <p className="text-[11px] font-semibold text-[#6E6182]">Mobile Dispatches</p>
          <p className="text-xl font-extrabold text-[#7E22CE]">
            {ops.dispatchAssignments.filter((d) => d.status === "Dispatched").length}
          </p>
        </div>
      </div>
    </div>
  );
}

