"use client";

import React, { useMemo, useState } from "react";
import { ClipboardList, Plus, Search, X } from "lucide-react";
import type { GovtOperationsState } from "@/hooks/useGovtOperations";

interface GovtFieldOperationsModuleProps {
  ops: GovtOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtFieldOperationsModule({
  ops,
  runOp,
}: GovtFieldOperationsModuleProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [empId, setEmpId] = useState("");
  const [instId, setInstId] = useState("");
  const [customInstName, setCustomInstName] = useState("");
  const [taskType, setTaskType] = useState("Field Visit");
  const [priority, setPriority] = useState("Normal");
  const [deadline, setDeadline] = useState("2026-12-15");
  const [instructions, setInstructions] = useState("");

  const activeEmployees = useMemo(
    () => ops.employees.filter((e) => e.is_active),
    [ops.employees]
  );

  const filteredTasks = useMemo(() => {
    return ops.tasks.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        t.task_code.toLowerCase().includes(q) ||
        t.assigned_to_name.toLowerCase().includes(q) ||
        t.institution_name.toLowerCase().includes(q) ||
        t.district.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || t.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [ops.tasks, search, statusFilter]);

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenEmpId = empId || activeEmployees[0]?.id;
    const chosenInst = ops.institutions.find((i) => i.id === instId);
    const instName = chosenInst?.org_name || customInstName.trim();

    if (!chosenEmpId || !instName) {
      setError("Please select an employee and an institution.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await runOp("create_task", {
        employee_id: chosenEmpId,
        institution_org_id: chosenInst?.id || null,
        institution_name: instName,
        institution_type: chosenInst?.org_type || "Educational Institution",
        district: chosenInst?.district || undefined,
        address: chosenInst?.address || "",
        contact_person: chosenInst?.contact_person || "",
        task_type: taskType,
        priority,
        deadline,
        instructions,
      });
      setShowModal(false);
      setCustomInstName("");
      setInstructions("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign task.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-extrabold text-[#1E1633]">
            Field Operations & Task Assignment
          </h2>
          <p className="text-[12.5px] text-[#6E6182]">
            Assign field visits & official inspections to officers — synced instantly to their Mobile App.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activeEmployees.length > 0) setEmpId(activeEmployees[0].id);
            if (ops.institutions.length > 0) setInstId(ops.institutions[0].id);
            setError("");
            setShowModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Assign Field / Inspection Task
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Assigned</p>
          <p className="mt-1 text-[22px] font-extrabold">{ops.tasks.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">In Progress / Pending</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1D4ED8]">
            {ops.tasks.filter((t) => ["Assigned", "Accepted", "In Progress"].includes(t.status)).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Submitted / Approved</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">
            {ops.tasks.filter((t) => ["Submitted", "Under Review", "Approved"].includes(t.status)).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Cancelled / Rejected</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#DC2626]">
            {ops.tasks.filter((t) => ["Cancelled", "Rejected"].includes(t.status)).length}
          </p>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
            <ClipboardList className="h-4 w-4 text-[#7E22CE]" /> Task Assignments ({filteredTasks.length})
          </h3>
          <div className="flex gap-2">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
              <option value="all">All Statuses</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Submitted">Submitted</option>
              <option value="Approved">Approved</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search task, officer..." className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Task Code</th>
                <th className="py-2 pr-3">Assigned Officer</th>
                <th className="py-2 pr-3">Institution</th>
                <th className="py-2 pr-3">Type & Priority</th>
                <th className="py-2 pr-3">Deadline</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {filteredTasks.map((t) => (
                <tr key={t.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{t.task_code}</td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{t.assigned_to_name}</p>
                    <p className="text-[11px] text-[#6E6182]">{t.assigned_role} • {t.district}</p>
                  </td>
                  <td className="py-2.5 pr-3">{t.institution_name}</td>
                  <td className="py-2.5 pr-3">{t.task_type} ({t.priority})</td>
                  <td className="py-2.5 pr-3">{t.deadline || "—"}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[#7E22CE]">{t.status}</td>
                  <td className="py-2.5 text-right">
                    {t.status !== "Cancelled" && t.status !== "Approved" && (
                      <button
                        type="button"
                        onClick={() =>
                          runOp("update_task_status", { id: t.id, status: "Cancelled" })
                        }
                        className="rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredTasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                    No field tasks assigned yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ASSIGN TASK MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAssignTask} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Assign Field / Inspection Task</h3>
              <button type="button" onClick={() => setShowModal(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</div>}
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Select Employee *</label>
                <select value={empId} onChange={(e) => setEmpId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  {activeEmployees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.full_name} ({e.role} — {e.district})
                    </option>
                  ))}
                  {activeEmployees.length === 0 && <option value="">No active employees</option>}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Select Institution</label>
                <select value={instId} onChange={(e) => setInstId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option value="">-- Enter Custom Institution Below --</option>
                  {ops.institutions.map((i) => (
                    <option key={i.id} value={i.id}>{i.org_name} ({i.district})</option>
                  ))}
                </select>
              </div>
              {!instId && (
                <input value={customInstName} onChange={(e) => setCustomInstName(e.target.value)} placeholder="Institution Name (e.g., Govt. High School, Puri)" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              )}
              <div className="grid grid-cols-3 gap-2">
                <select value={taskType} onChange={(e) => setTaskType(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
                  <option>Field Visit</option>
                  <option>Stock Survey</option>
                  <option>Inspection</option>
                  <option>Shortage Follow-up</option>
                  <option>Awareness Drive</option>
                </select>
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
                  <option>Low</option>
                  <option>Normal</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]" />
              </div>
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2} placeholder="Instructions for officer..." className="w-full rounded-xl border border-[#E2D6EE] p-3 text-[12.5px]" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy || activeEmployees.length === 0} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Assigning..." : "Assign Task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

