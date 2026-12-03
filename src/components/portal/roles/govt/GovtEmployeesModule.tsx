"use client";

import React, { useMemo, useState } from "react";
import { KeyRound, Plus, Search, ShieldCheck, UserCheck, Users, X } from "lucide-react";
import type { GovtOperationsState } from "@/hooks/useGovtOperations";
import {
  computeTier,
  EmployeePerformanceSection,
  type EmployeePerformanceSummary,
} from "@/components/portal/roles/shared/EmployeePerformanceSection";

interface GovtEmployeesModuleProps {
  ops: GovtOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtEmployeesModule({ ops, runOp }: GovtEmployeesModuleProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form fields
  const [fullName, setFullName] = useState("");
  const [employeeId, setEmployeeId] = useState("EMP-OD-101");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("Field Officer");
  const [role, setRole] = useState<"District Officer" | "Field Officer" | "Inspection Officer">("Field Officer");
  const [stateName, setStateName] = useState("Odisha");
  const [district, setDistrict] = useState("Khordha");
  const [block, setBlock] = useState("Bhubaneswar");
  const [reportingOfficer, setReportingOfficer] = useState("");

  const perfSummaries = useMemo<EmployeePerformanceSummary[]>(() => {
    return ops.employees.map((emp) => {
      const empTasks = ops.tasks.filter((t) => t.assigned_to_employee_id === emp.id);
      const tasksCompleted = empTasks.filter((t) =>
        ["Submitted", "Approved", "Under Review"].includes(t.status)
      ).length;
      const visits = ops.fieldReports.filter((r) => r.employee_id === emp.id);
      const inspections = ops.inspectionReports.filter((r) => r.employee_id === emp.id);
      const totalOutputs = tasksCompleted + visits.length + inspections.length;
      const { completionRate, score, tier } = computeTier(
        empTasks.length,
        tasksCompleted,
        totalOutputs
      );

      const recentWork: EmployeePerformanceSummary["recentWork"] = [
        ...visits.slice(0, 3).map((v) => ({
          title: `Field Visit: ${v.institution_name}`,
          meta: `${v.report_code} • Distributed: ${v.distributed_qty}`,
          status: v.review_status,
          date: new Date(v.visit_at || v.created_at).toLocaleDateString("en-IN"),
        })),
        ...inspections.slice(0, 3).map((i) => ({
          title: `Inspection: ${i.institution_name}`,
          meta: `${i.inspection_code} • ${i.outcome}`,
          status: i.review_status,
          date: new Date(i.created_at).toLocaleDateString("en-IN"),
        })),
      ];

      return {
        id: emp.id,
        employee_id: emp.employee_id,
        full_name: emp.full_name,
        role: emp.role,
        location: `${emp.district}${emp.block ? ` • ${emp.block}` : ""}`,
        is_active: emp.is_active,
        tasksAssigned: empTasks.length,
        tasksCompleted,
        completionRate,
        aiVerifiedCount: 0,
        totalOutputs,
        score,
        tier,
        metrics: [
          { label: "Tasks Done", value: `${tasksCompleted}/${empTasks.length}` },
          { label: "Field Visits", value: visits.length },
          { label: "Inspections", value: inspections.length },
          { label: "District", value: emp.district },
        ],
        recentWork,
      };
    });
  }, [ops]);

  const filtered = useMemo(() => {
    return ops.employees.filter((e) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        e.employee_id.toLowerCase().includes(q) ||
        e.district.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || e.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [ops.employees, search, roleFilter]);

  const activeCount = ops.employees.filter((e) => e.is_active).length;
  const distCount = ops.employees.filter((e) => e.role === "District Officer").length;
  const fieldCount = ops.employees.filter((e) => e.role === "Field Officer").length;
  const inspCount = ops.employees.filter((e) => e.role === "Inspection Officer").length;

  const handleCreateEmployee = async (e: React.FormEvent) => {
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
        state: stateName,
        district,
        block,
        reporting_officer: reportingOfficer,
      });
      setSuccessMsg(`Created ${role} account for ${fullName}. They can now sign in via Mobile.`);
      setShowAddModal(false);
      setFullName("");
      setEmail("");
      setPassword("");
      setEmployeeId(`EMP-OD-${Math.floor(100 + Math.random() * 899)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create employee.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-extrabold text-[#1E1633]">
            Employees & Field Staff Management
          </h2>
          <p className="text-[12.5px] text-[#6E6182]">
            Provision District Officers, Field Officers, and Inspection Officers for the Mobile App.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError("");
            setShowAddModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Add Employee
        </button>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] px-4 py-2.5 text-[12.5px] font-semibold text-[#15803D]">
          ✓ {successMsg}
        </div>
      )}

      {/* Employee Activity KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Employees</p>
          <p className="mt-1 text-[22px] font-extrabold">{ops.employees.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Active Accounts</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">District Officers</p>
          <p className="mt-1 text-[22px] font-extrabold">{distCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Field Officers</p>
          <p className="mt-1 text-[22px] font-extrabold">{fieldCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Inspection Officers</p>
          <p className="mt-1 text-[22px] font-extrabold">{inspCount}</p>
        </div>
      </div>

      {/* Employees Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
            <Users className="h-4 w-4 text-[#7E22CE]" /> Department Staff ({filtered.length})
          </h3>
          <div className="flex gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
            >
              <option value="all">All Roles</option>
              <option value="District Officer">District Officer</option>
              <option value="Field Officer">Field Officer</option>
              <option value="Inspection Officer">Inspection Officer</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, district..."
                className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Emp ID</th>
                <th className="py-2 pr-3">Name & Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">District / Block</th>
                <th className="py-2 pr-3">Tasks</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {filtered.map((emp) => {
                const empTasks = ops.tasks.filter(
                  (t) => t.assigned_to_employee_id === emp.id
                ).length;
                return (
                  <tr key={emp.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{emp.employee_id}</td>
                    <td className="py-2.5 pr-3">
                      <p className="font-bold text-[#1E1633]">{emp.full_name}</p>
                      <p className="text-[11px] text-[#6E6182]">{emp.email}</p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#7E22CE]">
                        <ShieldCheck className="h-3 w-3" /> {emp.role}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {emp.district}
                      {emp.block ? ` / ${emp.block}` : ""}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">{empTasks}</td>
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
                    <td className="py-2.5 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await runOp("send_password_reset", { email: emp.email });
                          setSuccessMsg(`Password reset email sent to ${emp.email}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2D6EE] px-2 py-1 text-[11px] font-semibold text-[#3C2B54]"
                        title="Send Password Reset"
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
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                          emp.is_active
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#DCFCE7] text-[#15803D]"
                        }`}
                      >
                        <UserCheck className="h-3 w-3" />
                        {emp.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                    No employees added yet. Click + Add Employee to create Mobile App credentials.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EmployeePerformanceSection summaries={perfSummaries} />

      {/* ADD EMPLOYEE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleCreateEmployee}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">
                Add Government Employee (Mobile Access)
              </h3>
              <button type="button" onClick={() => setShowAddModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Employee Full Name *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} placeholder="Employee ID (unique) *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Official Email *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Temporary Password (min 6 chars) *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={role} onChange={(e) => {
                const r = e.target.value as "District Officer" | "Field Officer" | "Inspection Officer";
                setRole(r);
                setDesignation(r);
              }} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option value="District Officer">District Officer</option>
                <option value="Field Officer">Field Officer</option>
                <option value="Inspection Officer">Inspection Officer</option>
              </select>
              <input required value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="State *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Assigned District *" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input value={block} onChange={(e) => setBlock(e.target.value)} placeholder="Assigned Block" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input value={reportingOfficer} onChange={(e) => setReportingOfficer(e.target.value)} placeholder="Reporting Officer" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Provisioning..." : "Create Employee Account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

