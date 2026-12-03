"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, ClipboardList, Plus, ShieldCheck } from "lucide-react";
import type { OrgOperationsState } from "@/hooks/useOrgOperations";

export function NgoHealthcareOpsPanel({
  orgType,
  ops,
  runOp,
}: {
  orgType: "ngo" | "healthcare";
  ops: OrgOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}) {
  const [empId, setEmpId] = useState(ops.employees[0]?.id || "");
  const [taskType, setTaskType] = useState(
    orgType === "ngo" ? "Community Distribution" : "Facility Support"
  );
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState(false);

  // NGO survey creation
  const [surveyTitle, setSurveyTitle] = useState("");
  const [surveyArea, setSurveyArea] = useState("");

  // Healthcare facility creation
  const [facName, setFacName] = useState("");
  const [facType, setFacType] = useState("PHC");
  const [facDistrict, setFacDistrict] = useState("");

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = empId || ops.employees[0]?.id;
    if (!targetId || !title.trim()) return;
    setBusy(true);
    try {
      await runOp("create_task", {
        assigned_to_employee_id: targetId,
        task_type: taskType,
        title: title.trim(),
        location: location.trim(),
        instructions: instructions.trim(),
      });
      setTitle("");
      setInstructions("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Task Assignment + Live Task Monitor */}
      <div className="grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleAssignTask}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[#7E22CE]" />
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              Assign Task to Mobile Staff
            </h3>
          </div>
          <select
            value={empId || ops.employees[0]?.id || ""}
            onChange={(e) => setEmpId(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#E5DAF0] px-3 text-[13px]"
          >
            {ops.employees.length === 0 && <option value="">No employees added yet</option>}
            {ops.employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.full_name} ({emp.role})
              </option>
            ))}
          </select>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task Title"
              className="h-10 rounded-xl border border-[#E5DAF0] px-3 text-[13px]"
            />
            <input
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
              placeholder="Task Type"
              className="h-10 rounded-xl border border-[#E5DAF0] px-3 text-[13px]"
            />
          </div>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={orgType === "ngo" ? "Village / Ward / Block" : "Facility / Department"}
            className="h-10 w-full rounded-xl border border-[#E5DAF0] px-3 text-[13px]"
          />
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Instructions for employee..."
            rows={2}
            className="w-full rounded-xl border border-[#E5DAF0] p-3 text-[13px]"
          />
          <button
            type="submit"
            disabled={busy || ops.employees.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> {busy ? "Assigning..." : "Assign Task"}
          </button>
        </form>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="text-[15px] font-bold text-[#1E1633] mb-3">
            Live Staff Task Monitor ({ops.tasks.length})
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {ops.tasks.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl border border-[#F4EEF9] px-3 py-2 text-[12.5px]"
              >
                <div>
                  <p className="font-semibold text-[#1E1633]">{t.title}</p>
                  <p className="text-[11px] text-[#7C718D]">
                    {t.assigned_to_name} • {t.location || t.task_type}
                  </p>
                </div>
                <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-bold text-[#7E22CE]">
                  {t.status}
                </span>
              </div>
            ))}
            {ops.tasks.length === 0 && (
              <p className="text-[12.5px] text-[#7C718D]">No tasks assigned yet.</p>
            )}
          </div>
        </div>
      </div>

      {orgType === "ngo" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Live Mobile Distributions */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="text-[15px] font-bold text-[#1E1633] mb-3">
              Real-Time Field Distributions ({ops.ngoDistributions?.length ?? 0})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.ngoDistributions ?? []).map((d) => (
                <div
                  key={d.id}
                  className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <div>
                    <p className="font-semibold text-[#1E1633]">
                      {String(d.product_name)} — {String(d.quantity)} packs
                    </p>
                    <p className="text-[11px] text-[#7C718D]">
                      {String(d.employee_name)} • {String(d.location_label || d.village || "Area")}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6E6182]">
                    {String(d.distribution_date)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Shortage Requests */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="text-[15px] font-bold text-[#1E1633] mb-3">
              Field Shortage Requests ({ops.ngoShortageRequests?.length ?? 0})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.ngoShortageRequests ?? []).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <div>
                    <p className="font-semibold text-[#1E1633]">
                      {String(r.product_name)} ({String(r.requested_qty)})
                    </p>
                    <p className="text-[11px] text-[#7C718D]">
                      {String(r.employee_name)} • {String(r.urgency)} • {String(r.location)}
                    </p>
                  </div>
                  {r.status === "Pending" ? (
                    <button
                      type="button"
                      onClick={() =>
                        runOp("update_shortage_status", { id: r.id, status: "Approved" })
                      }
                      className="rounded-lg bg-[#7E22CE] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Approve
                    </button>
                  ) : (
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                      {String(r.status)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Awareness Sessions & Survey Analytics */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="text-[15px] font-bold text-[#1E1633] mb-3">
              Health Educator Sessions ({ops.awarenessSessions?.length ?? 0})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.awarenessSessions ?? []).map((s) => (
                <div
                  key={s.id}
                  className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <div>
                    <p className="font-semibold text-[#1E1633]">{String(s.topic)}</p>
                    <p className="text-[11px] text-[#7C718D]">
                      {String(s.employee_name)} • {String(s.location)}
                    </p>
                  </div>
                  <span className="font-bold text-[#7E22CE]">
                    {String(s.attendance_count)} attendees
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              Surveys & Community Responses ({ops.surveyResponses?.length ?? 0})
            </h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!surveyTitle.trim()) return;
                await runOp("create_survey", {
                  title: surveyTitle.trim(),
                  target_area: surveyArea.trim(),
                });
                setSurveyTitle("");
                setSurveyArea("");
              }}
              className="flex gap-2"
            >
              <input
                value={surveyTitle}
                onChange={(e) => setSurveyTitle(e.target.value)}
                placeholder="New Survey Title"
                className="h-9 flex-1 rounded-xl border border-[#E5DAF0] px-3 text-[12.5px]"
              />
              <input
                value={surveyArea}
                onChange={(e) => setSurveyArea(e.target.value)}
                placeholder="Target Area"
                className="h-9 w-32 rounded-xl border border-[#E5DAF0] px-3 text-[12.5px]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#7E22CE] px-3 text-[12px] font-semibold text-white"
              >
                Create
              </button>
            </form>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {(ops.surveyResponses ?? []).map((sr) => (
                <div key={sr.id} className="border-b border-[#F4EEF9] py-2 text-[12px]">
                  <p className="font-semibold text-[#1E1633]">
                    {String(sr.location)} — Availability: {String(sr.product_availability)}
                  </p>
                  <p className="text-[#7C718D]">
                    Access: {String(sr.product_accessibility)} • Awareness:{" "}
                    {String(sr.awareness_level)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Healthcare Facilities */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#7E22CE]" />
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Facilities (Hospitals / PHCs / CHCs)
              </h3>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!facName.trim()) return;
                await runOp("create_facility", {
                  facility_name: facName.trim(),
                  facility_type: facType,
                  district: facDistrict.trim(),
                });
                setFacName("");
                setFacDistrict("");
              }}
              className="grid gap-2 sm:grid-cols-3"
            >
              <input
                value={facName}
                onChange={(e) => setFacName(e.target.value)}
                placeholder="Facility Name"
                className="h-9 rounded-xl border border-[#E5DAF0] px-3 text-[12.5px]"
              />
              <select
                value={facType}
                onChange={(e) => setFacType(e.target.value)}
                className="h-9 rounded-xl border border-[#E5DAF0] px-2 text-[12.5px]"
              >
                {["PHC", "CHC", "Hospital", "Sub-Center", "Clinic"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-9 rounded-xl bg-[#7E22CE] px-3 text-[12px] font-semibold text-white"
              >
                Add Facility
              </button>
            </form>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {(ops.facilities ?? []).map((f) => (
                <div
                  key={f.id}
                  className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <span className="font-semibold text-[#1E1633]">{String(f.facility_name)}</span>
                  <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[11px] font-bold text-[#7E22CE]">
                    {String(f.facility_type)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Facility Inventory */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="text-[15px] font-bold text-[#1E1633] mb-3">
              Live Facility Inventory ({ops.hcInventory?.length ?? 0} Batches)
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.hcInventory ?? []).map((inv) => (
                <div
                  key={inv.id}
                  className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <div>
                    <p className="font-semibold text-[#1E1633]">
                      {String(inv.product_name)} ({String(inv.batch_no)})
                    </p>
                    <p className="text-[11px] text-[#7C718D]">
                      {String(inv.facility_name)} • Exp: {String(inv.expiry_date || "N/A")}
                    </p>
                  </div>
                  <span className="font-bold text-[#7E22CE]">
                    {String(inv.available_qty)} avail
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Inspection & Compliance Reports */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="h-4 w-4 text-[#7E22CE]" />
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Facility Inspections & Compliance ({ops.hcInspections?.length ?? 0})
              </h3>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.hcInspections ?? []).map((insp) => (
                <div key={insp.id} className="border-b border-[#F4EEF9] py-2 text-[12.5px]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#1E1633]">
                      {String(insp.facility_name)}
                    </span>
                    <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[11px] font-bold text-[#7E22CE]">
                      {String(insp.compliance_status)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#7C718D]">{String(insp.findings)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Patient/Department Stock Issues & Awareness */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Recent Facility Issues ({ops.hcIssues?.length ?? 0}) & Sessions (
                {ops.awarenessSessions?.length ?? 0})
              </h3>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(ops.hcIssues ?? []).map((iss) => (
                <div
                  key={iss.id}
                  className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]"
                >
                  <div>
                    <p className="font-semibold text-[#1E1633]">
                      {String(iss.product_name)} ({String(iss.quantity)} packs)
                    </p>
                    <p className="text-[11px] text-[#7C718D]">
                      {String(iss.patient_category)} • {String(iss.employee_name)}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6E6182]">
                    {String(iss.issue_code)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

