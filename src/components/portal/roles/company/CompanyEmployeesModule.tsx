"use client";

import React, { useMemo, useState } from "react";
import { KeyRound, Plus, Search, ShieldCheck, UserCheck, Users, X } from "lucide-react";
import type { CompanyOperationsState } from "@/hooks/useCompanyOperations";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import {
  computeTier,
  EmployeePerformanceSection,
  type EmployeePerformanceSummary,
} from "@/components/portal/roles/shared/EmployeePerformanceSection";

export function CompanyEmployeesModule({
  data,
  ops,
  runOp,
}: {
  data: CompanyPortalData;
  ops: CompanyOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [fullName, setFullName] = useState("");
  const [employeeId, setEmployeeId] = useState("CMP-EMP-101");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Production Operator");
  const [role, setRole] = useState<"Production Operator" | "QC Inspector" | "Dispatch Staff">(
    "Production Operator"
  );
  const [unit, setUnit] = useState(data.units[0]?.unit_name || "Main Plant");
  const [manager, setManager] = useState("Company Admin");

  const perfSummaries = useMemo<EmployeePerformanceSummary[]>(() => {
    return ops.employees.map((emp) => {
      const pTasks = ops.productionTasks.filter((t) => t.assigned_to_employee_id === emp.id);
      const pDone = pTasks.filter((t) => ["Submitted", "Completed"].includes(t.status)).length;
      const pRecords = ops.productionRecords.filter((r) => r.employee_id === emp.id);
      const dTasks = ops.dispatchAssignments.filter((d) => d.assigned_to_employee_id === emp.id);
      const dDone = dTasks.filter((d) => d.status === "Dispatched").length;

      const totalAssigned = pTasks.length + dTasks.length;
      const totalDone = pDone + dDone;
      const unitsProduced = pRecords.reduce((s, r) => s + Number(r.actual_qty || 0), 0);
      const totalOutputs = totalDone + pRecords.length;
      const { completionRate, score, tier } = computeTier(
        totalAssigned,
        totalDone,
        totalOutputs
      );

      const recentWork: EmployeePerformanceSummary["recentWork"] = [
        ...pRecords.slice(0, 3).map((r) => ({
          title: `Produced ${r.actual_qty} — ${r.product_name}`,
          meta: `Batch ${r.batch_no} • ${r.manufacturing_unit}`,
          status: "Logged",
          date: new Date(r.created_at).toLocaleDateString("en-IN"),
        })),
        ...dTasks
          .filter((d) => d.status === "Dispatched")
          .slice(0, 3)
          .map((d) => ({
            title: `Dispatched: ${d.product_name}`,
            meta: `${d.assignment_code} • ${d.buyer_name}`,
            status: d.status,
            date: new Date(d.created_at).toLocaleDateString("en-IN"),
          })),
      ];

      return {
        id: emp.id,
        employee_id: emp.employee_id,
        full_name: emp.full_name,
        role: emp.role,
        location: emp.manufacturing_unit,
        is_active: emp.is_active,
        tasksAssigned: totalAssigned,
        tasksCompleted: totalDone,
        completionRate,
        aiVerifiedCount: 0,
        totalOutputs,
        score,
        tier,
        metrics: [
          { label: "Tasks Done", value: `${totalDone}/${totalAssigned}` },
          { label: "Batches Logged", value: pRecords.length },
          { label: "Units Produced", value: unitsProduced },
          { label: "Dispatches", value: `${dDone}/${dTasks.length}` },
        ],
        recentWork,
      };
    });
  }, [ops]);

  const filtered = useMemo(() => {
    return ops.employees.filter((e) => {
      const matchRole = roleFilter === "all" || e.role === roleFilter;
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        e.employee_id.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      return matchRole && matchQ;
    });
  }, [ops.employees, roleFilter, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccessMsg("");
    try {
      await runOp("create_employee", {
        full_name: fullName,
        employee_id: employeeId,
        email,
        password,
        phone,
        designation,
        role,
        manufacturing_unit: unit,
        reporting_manager: manager,
      });
      setShowAdd(false);
      setFullName("");
      setEmail("");
      setPassword("");
      setSuccessMsg(`Created ${role} account for ${fullName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create employee.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6182]">
            <span>Total Staff</span>
            <Users className="h-4 w-4 text-[#7E22CE]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633]">{ops.employees.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6182]">
            <span>Production Operators</span>
            <UserCheck className="h-4 w-4 text-[#7E22CE]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633]">
            {ops.employees.filter((e) => e.role === "Production Operator").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6182]">
            <span>QC Inspectors</span>
            <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633]">
            {ops.employees.filter((e) => e.role === "QC Inspector").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6182]">
            <span>Dispatch Staff</span>
            <UserCheck className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633]">
            {ops.employees.filter((e) => e.role === "Dispatch Staff").length}
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-[13px] font-semibold text-[#15803D]">
          {successMsg}
        </div>
      )}

      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#8E7FA3]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee..."
                className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#7E22CE]"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] px-3 py-2 text-[13px] outline-none"
            >
              <option value="all">All Roles</option>
              <option value="Production Operator">Production Operator</option>
              <option value="QC Inspector">QC Inspector</option>
              <option value="Dispatch Staff">Dispatch Staff</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#A855F7] px-4 py-2 text-[13px] font-semibold text-white shadow-sm"
          >
            <Plus className="h-4 w-4" /> Add Company Employee
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name & Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Unit</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {filtered.map((emp) => (
                <tr key={emp.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{emp.employee_id}</td>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#1E1633]">{emp.full_name}</p>
                    <p className="text-[11px] text-[#7C718D]">{emp.email}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">
                      {emp.role}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-[#4C3E61]">{emp.manufacturing_unit}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        emp.is_active
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                      }`}
                    >
                      {emp.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => runOp("send_password_reset", { email: emp.email })}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DAF0] px-2.5 py-1 text-[11px] font-semibold text-[#5A155D]"
                      >
                        <KeyRound className="h-3 w-3" /> Reset
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runOp("toggle_employee_active", {
                            id: emp.id,
                            is_active: !emp.is_active,
                          })
                        }
                        className="rounded-lg border border-[#E5DAF0] px-2.5 py-1 text-[11px] font-semibold text-[#1E1633]"
                      >
                        {emp.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#7C718D]">
                    No company mobile employees added yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EmployeePerformanceSection summaries={perfSummaries} />

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E1633]">Add Company Mobile Employee</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>
            {error && (
              <p className="mb-3 rounded-lg bg-red-50 p-2.5 text-[12px] font-semibold text-red-700">
                {error}
              </p>
            )}
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Employee Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <input
                required
                placeholder="Employee ID (e.g. CMP-101)"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <input
                required
                type="email"
                placeholder="Official Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <input
                type="password"
                placeholder="Initial Password (min 6)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <input
                placeholder="Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <select
                value={role}
                onChange={(e) => {
                  const next = e.target.value as "Production Operator" | "QC Inspector" | "Dispatch Staff";
                  setRole(next);
                  setDesignation(next);
                }}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              >
                <option value="Production Operator">Production Operator</option>
                <option value="QC Inspector">QC Inspector</option>
                <option value="Dispatch Staff">Dispatch Staff</option>
              </select>
              <input
                placeholder="Manufacturing Unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <input
                placeholder="Reporting Manager"
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]"
              />
              <div className="sm:col-span-2 mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-[#E5DAF0] px-4 py-2 text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
                >
                  {busy ? "Creating..." : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

