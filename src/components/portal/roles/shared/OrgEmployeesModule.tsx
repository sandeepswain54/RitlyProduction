"use client";

import React, { useMemo, useState } from "react";
import { Edit2, KeyRound, Plus, Search, Users, X } from "lucide-react";
import type { OrgEmployeeRecord, OrgOperationsState } from "@/hooks/useOrgOperations";
import {
  computeTier,
  EmployeePerformanceSection,
  type EmployeePerformanceSummary,
} from "@/components/portal/roles/shared/EmployeePerformanceSection";

const ROLES_BY_ORG: Record<
  "institution" | "warehouse" | "logistics" | "ngo" | "healthcare",
  string[]
> = {
  institution: ["Institution Coordinator", "Hostel Warden", "Distribution Staff"],
  warehouse: ["Receiving Operator", "Inventory Operator", "Picker / Packer", "Dispatch Operator"],
  logistics: ["Driver", "Delivery Agent", "Fleet Supervisor"],
  ngo: ["Field Worker", "Health Educator", "Survey Officer"],
  healthcare: [
    "Healthcare Worker",
    "Pharmacist / Storekeeper",
    "Health Educator",
    "Facility Inspector",
  ],
};

export function OrgEmployeesModule({
  orgType,
  ops,
  runOp,
}: {
  orgType: "institution" | "warehouse" | "logistics" | "ngo" | "healthcare";
  ops: OrgOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const roles = ROLES_BY_ORG[orgType];
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [fullName, setFullName] = useState("");
  const [employeeId, setEmployeeId] = useState(`${orgType.slice(0, 3).toUpperCase()}-101`);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState(roles[0]);
  const [dept, setDept] = useState("");
  const [location, setLocation] = useState("");
  const [district, setDistrict] = useState("");
  const [block, setBlock] = useState("");
  const [village, setVillage] = useState("");
  const [manager, setManager] = useState("Organization Admin");
  const [editing, setEditing] = useState<OrgEmployeeRecord | null>(null);

  const perfSummaries = useMemo<EmployeePerformanceSummary[]>(() => {
    return ops.employees.map((emp) => {
      const empTasks = ops.tasks.filter((t) => t.assigned_to_employee_id === emp.id);
      const tasksCompleted = empTasks.filter((t) => t.status === "Completed").length;
      const aiVerifiedCount = empTasks.filter((t) => t.ai_verified === true).length;

      const recentWork: EmployeePerformanceSummary["recentWork"] = empTasks
        .filter((t) => t.status === "Completed")
        .slice(0, 5)
        .map((t) => ({
          title: t.title,
          meta: `${t.task_code} • ${t.location || t.task_type}`,
          status: t.ai_verified ? "AI Verified" : "Completed",
          date: new Date(t.proof_submitted_at || t.created_at).toLocaleDateString("en-IN"),
        }));

      let totalOutputs = tasksCompleted;
      const metrics: EmployeePerformanceSummary["metrics"] = [
        { label: "Tasks Done", value: `${tasksCompleted}/${empTasks.length}` },
        { label: "AI Proofs", value: aiVerifiedCount },
      ];

      if (orgType === "ngo") {
        const dists = (ops.ngoDistributions ?? []).filter((d) => d.employee_id === emp.id);
        const sess = (ops.awarenessSessions ?? []).filter((s) => s.employee_id === emp.id);
        const surv = (ops.surveyResponses ?? []).filter((r) => r.employee_id === emp.id);
        const units = dists.reduce((acc, d) => acc + Number(d.quantity || 0), 0);
        totalOutputs += dists.length + sess.length + surv.length;
        metrics.push(
          { label: "Distributions", value: `${dists.length} (${units})` },
          { label: "Sessions / Surveys", value: `${sess.length} / ${surv.length}` }
        );
      } else if (orgType === "healthcare") {
        const iss = (ops.hcIssues ?? []).filter((i) => i.employee_name === emp.full_name);
        const rec = (ops.hcReceipts ?? []).filter((r) => r.employee_id === emp.id);
        const insp = (ops.hcInspections ?? []).filter((i) => i.employee_id === emp.id);
        const sess = (ops.awarenessSessions ?? []).filter((s) => s.employee_id === emp.id);
        totalOutputs += iss.length + rec.length + insp.length + sess.length;
        metrics.push(
          { label: "Issues / GRNs", value: `${iss.length} / ${rec.length}` },
          { label: "Inspections / Sess", value: `${insp.length} / ${sess.length}` }
        );
      } else if (orgType === "institution") {
        const dists = (ops.distributions ?? []).filter((d) => d.employee_id === emp.id);
        const aw = (ops.awareness ?? []).filter((a) => a.employee_id === emp.id);
        totalOutputs += dists.length + aw.length;
        metrics.push(
          { label: "Distributions", value: dists.length },
          { label: "Awareness", value: aw.length }
        );
      } else if (orgType === "warehouse") {
        const rec = (ops.receipts ?? []).filter((r) => r.employee_id === emp.id);
        const pck = (ops.pickingTasks ?? []).filter((p) => p.assigned_to_employee_id === emp.id);
        totalOutputs += rec.length + pck.length;
        metrics.push(
          { label: "GRNs Received", value: rec.length },
          { label: "Picking Tasks", value: pck.length }
        );
      } else if (orgType === "logistics") {
        const tr = (ops.trips ?? []).filter((t) => t.driver_employee_id === emp.id);
        const del = (ops.deliveries ?? []).filter((d) => d.employee_id === emp.id);
        totalOutputs += tr.length + del.length;
        metrics.push(
          { label: "Trips", value: tr.length },
          { label: "Deliveries", value: del.length }
        );
      }

      const { completionRate, score, tier } = computeTier(
        empTasks.length,
        tasksCompleted,
        totalOutputs
      );

      return {
        id: emp.id,
        employee_id: emp.employee_id,
        full_name: emp.full_name,
        role: emp.role,
        location: emp.assigned_location || emp.department_unit || "",
        is_active: emp.is_active,
        tasksAssigned: empTasks.length,
        tasksCompleted,
        completionRate,
        aiVerifiedCount,
        totalOutputs,
        score,
        tier,
        metrics,
        recentWork,
      };
    });
  }, [ops, orgType]);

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
    setSuccess("");
    try {
      await runOp("create_employee", {
        org_type: orgType,
        full_name: fullName,
        employee_id: employeeId,
        email,
        password,
        phone,
        designation: role,
        role,
        department_unit: dept,
        assigned_location: location,
        district,
        block,
        village,
        operational_area: [village, block, district].filter(Boolean).join(", "),
        reporting_manager: manager,
      });
      setShowAdd(false);
      setFullName("");
      setEmail("");
      setPassword("");
      setSuccess(`Created ${role} account for ${fullName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create employee.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <div className="flex items-center justify-between text-[12px] font-semibold text-[#6E6182]">
            <span>Total Staff</span>
            <Users className="h-4 w-4 text-[#7E22CE]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#1E1633]">{ops.employees.length}</p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <span className="text-[12px] font-semibold text-[#6E6182]">Active Accounts</span>
          <p className="mt-2 text-2xl font-extrabold text-[#15803D]">
            {ops.employees.filter((e) => e.is_active).length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <span className="text-[12px] font-semibold text-[#6E6182]">Assigned Tasks</span>
          <p className="mt-2 text-2xl font-extrabold text-[#7E22CE]">{ops.tasks.length}</p>
        </div>
      </div>

      {success && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-[13px] font-semibold text-[#15803D]">
          {success}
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
                placeholder="Search staff..."
                className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] py-2 pl-9 pr-3 text-[13px] outline-none"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] px-3 py-2 text-[13px]"
            >
              <option value="all">All Roles</option>
              {roles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7E22CE] to-[#A855F7] px-4 py-2 text-[13px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add Employee
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">ID</th>
                <th className="py-2 pr-3">Name & Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Location / Dept</th>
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
                  <td className="py-2.5 pr-3 text-[#4C3E61]">
                    {emp.assigned_location || emp.department_unit || "—"}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${emp.is_active ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"}`}>
                      {emp.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(emp)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DAF0] px-2.5 py-1 text-[11px] font-semibold text-[#5A155D]"
                      >
                        <Edit2 className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => runOp("send_password_reset", { email: emp.email })}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DAF0] px-2.5 py-1 text-[11px] font-semibold text-[#5A155D]"
                      >
                        <KeyRound className="h-3 w-3" /> Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => runOp("toggle_employee_active", { id: emp.id, is_active: !emp.is_active })}
                        className="rounded-lg border border-[#E5DAF0] px-2.5 py-1 text-[11px] font-semibold"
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
                    No mobile employees added yet.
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
              <h3 className="text-lg font-bold text-[#1E1633]">Add Mobile Staff Account</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>
            {error && (
              <p className="mb-3 rounded-lg bg-red-50 p-2.5 text-[12px] font-semibold text-red-700">{error}</p>
            )}
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-2">
              <input required placeholder="Employee Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input required placeholder="Employee ID" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input required type="email" placeholder="Official Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input type="password" placeholder="Initial Password (min 6)" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input placeholder="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]">
                {roles.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <input placeholder="Department / Unit" value={dept} onChange={(e) => setDept(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input placeholder={orgType === "healthcare" ? "Assigned Facility (PHC / CHC / Hospital)" : "Assigned Location / Operational Area"} value={location} onChange={(e) => setLocation(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              {(orgType === "ngo" || orgType === "healthcare") && (
                <>
                  <input placeholder="District" value={district} onChange={(e) => setDistrict(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
                  <input placeholder="Block / Ward" value={block} onChange={(e) => setBlock(e.target.value)} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
                  {orgType === "ngo" && (
                    <input placeholder="Village / Community" value={village} onChange={(e) => setVillage(e.target.value)} className="sm:col-span-2 rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
                  )}
                </>
              )}
              <input placeholder="Reporting Manager" value={manager} onChange={(e) => setManager(e.target.value)} className="sm:col-span-2 rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <div className="sm:col-span-2 mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl border border-[#E5DAF0] px-4 py-2 text-[13px] font-semibold">Cancel</button>
                <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[13px] font-semibold text-white disabled:opacity-60">
                  {busy ? "Creating..." : "Create Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E1633]">Edit Employee</h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await runOp("update_employee", {
                    id: editing.id,
                    full_name: editing.full_name,
                    phone: editing.phone,
                    role: editing.role,
                    assigned_location: editing.assigned_location,
                    district: editing.district || "",
                    block: editing.block || "",
                    village: editing.village || "",
                  });
                  setEditing(null);
                  setSuccess(`Updated ${editing.full_name}.`);
                } finally {
                  setBusy(false);
                }
              }}
              className="grid gap-3"
            >
              <input required value={editing.full_name} onChange={(e) => setEditing({ ...editing, full_name: e.target.value })} placeholder="Full Name" className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} placeholder="Phone" className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]">
                {roles.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              <input value={editing.assigned_location} onChange={(e) => setEditing({ ...editing, assigned_location: e.target.value })} placeholder="Assigned Location / Facility" className="rounded-xl border border-[#E5DAF0] px-3 py-2 text-[13px]" />
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[#E5DAF0] px-4 py-2 text-[13px] font-semibold">Cancel</button>
                <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[13px] font-semibold text-white">
                  {busy ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

