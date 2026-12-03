"use client";

import React, { useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import type { OrgOperationsState } from "@/hooks/useOrgOperations";
import { TaskProofVerificationCard } from "@/components/portal/roles/shared/TaskProofVerificationCard";

export function OrgMobileOpsPanel({
  orgType,
  ops,
  runOp,
}: {
  orgType: "institution" | "warehouse" | "logistics";
  ops: OrgOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const [empId, setEmpId] = useState(ops.employees[0]?.id || "");
  const [title, setTitle] = useState("");
  const [refNo, setRefNo] = useState("");
  const [location, setLocation] = useState("");
  const [qty, setQty] = useState("500");
  const [busy, setBusy] = useState(false);
  const [assignedMsg, setAssignedMsg] = useState("");

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmp = empId || ops.employees[0]?.id;
    if (!targetEmp) return;
    setBusy(true);
    setAssignedMsg("");
    try {
      if (orgType === "warehouse") {
        await runOp("create_picking_task", {
          assigned_to_employee_id: targetEmp,
          destination_name: location || "Assigned Institution",
          product_name: title || "Sanitary Pads",
          batch_no: refNo || "WH-2026-001",
          requested_qty: Number(qty) || 500,
        });
      } else if (orgType === "logistics") {
        await runOp("create_trip", {
          driver_employee_id: targetEmp,
          dispatch_no: refNo || "DSP-2026-101",
          pickup_warehouse: "Central Warehouse",
          destination_name: location || "District School",
          product_name: title || "Sanitary Pads",
          quantity: Number(qty) || 500,
        });
      } else {
        await runOp("create_task", {
          assigned_to_employee_id: targetEmp,
          task_type: "Distribution",
          title: title || "Student Distribution",
          reference_no: refNo,
          location: location || "Hostel Block A",
          target_qty: Number(qty) || 200,
        });
      }
      setTitle("");
      setRefNo("");
      setAssignedMsg("Task assigned and synced to mobile app in real time!");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-5 rounded-2xl border border-[#EFE9F5] bg-white p-5">
      <div className="flex items-center gap-2">
        <ClipboardList className="h-5 w-5 text-[#7E22CE]" />
        <h3 className="text-[15.5px] font-bold text-[#1E1633]">
          Mobile Task Assignment & Real-Time Field Updates
        </h3>
      </div>

      <form onSubmit={handleAssignTask} className="grid gap-3 rounded-xl bg-[#FAF8FC] p-4 sm:grid-cols-5">
        <select
          value={empId || ops.employees[0]?.id || ""}
          onChange={(e) => setEmpId(e.target.value)}
          className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
        >
          {ops.employees.length === 0 && <option value="">No Staff Added</option>}
          {ops.employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.full_name} ({e.role})
            </option>
          ))}
        </select>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={orgType === "logistics" ? "Product / Cargo" : "Task / Product"}
          className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={orgType === "institution" ? "Hostel / Class" : "Destination"}
          className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
        />
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          placeholder="Qty"
          className="rounded-xl border border-[#E5DAF0] bg-white px-3 py-2 text-[12.5px]"
        />
        <button
          type="submit"
          disabled={busy || ops.employees.length === 0}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> {busy ? "Assigning..." : "Assign"}
        </button>
      </form>
      {assignedMsg && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-[12.5px] font-semibold text-[#15803D]">
          {assignedMsg}
        </div>
      )}

      {ops.tasks.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[13px] font-bold text-[#4C3E61]">
            Assigned Tasks & Gemini AI Proof Verification ({ops.tasks.length})
          </h4>
          <div className="grid gap-3 lg:grid-cols-2">
            {ops.tasks.slice(0, 6).map((t) => (
              <TaskProofVerificationCard key={t.id} task={t} />
            ))}
          </div>
        </div>
      )}

      {orgType === "institution" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Mobile Distribution Records ({ops.distributions?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.distributions || []).slice(0, 5).map((d) => (
                <div key={d.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{d.record_code} — {d.product_name} ({d.quantity})</p>
                  <p className="text-[#6E6182]">By {d.employee_name} • {d.beneficiary_category} • {d.department_or_hostel}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Awareness Activities ({ops.awareness?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.awareness || []).slice(0, 5).map((a) => (
                <div key={a.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{a.title}</p>
                  <p className="text-[#6E6182]">Participants: {a.participants_count} • By {a.employee_name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {orgType === "warehouse" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Mobile GRN Receipts ({ops.receipts?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.receipts || []).slice(0, 5).map((r) => (
                <div key={r.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{r.grn_no} — {r.product_name} ({r.batch_no})</p>
                  <p className="text-[#6E6182]">Received: {r.received_qty} • Damaged: {r.damaged_qty} • {r.verification_status}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Picking & Packing Tasks ({ops.pickingTasks?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.pickingTasks || []).slice(0, 5).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{p.pick_code} — {p.destination_name}</p>
                  <p className="text-[#6E6182]">{p.product_name} ({p.requested_qty}) • {p.assigned_to_name} • {p.status}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {orgType === "logistics" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Assigned Trips ({ops.trips?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.trips || []).slice(0, 5).map((t) => (
                <div key={t.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{t.trip_no} — {t.pickup_warehouse} → {t.destination_name}</p>
                  <p className="text-[#6E6182]">Driver: {t.driver_name} • Qty: {t.quantity} • {t.status}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="mb-2 text-[13px] font-bold text-[#4C3E61]">
              Proof of Delivery ({ops.deliveries?.length || 0})
            </h4>
            <div className="space-y-2">
              {(ops.deliveries || []).slice(0, 5).map((d) => (
                <div key={d.id} className="rounded-xl border border-[#EFE7F5] p-3 text-[12.5px]">
                  <p className="font-bold text-[#1E1633]">{d.delivery_no} — {d.destination_name} ({d.status})</p>
                  <p className="text-[#6E6182]">Recipient: {d.recipient_name} • Delivered: {d.delivered_qty}</p>
                  {typeof d.photo_url === "string" && d.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={d.photo_url} alt="Delivery proof" className="mt-2 h-16 w-16 rounded-lg object-cover" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
