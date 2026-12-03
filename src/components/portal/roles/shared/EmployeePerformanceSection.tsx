"use client";

import React, { useState } from "react";
import { Award, CheckCircle2, Clock, Sparkles, TrendingUp, X } from "lucide-react";

export interface EmployeePerfMetric {
  label: string;
  value: string | number;
}

export interface EmployeePerfActivity {
  title: string;
  meta: string;
  status: string;
  date: string;
}

export interface EmployeePerformanceSummary {
  id: string;
  employee_id: string;
  full_name: string;
  role: string;
  location: string;
  is_active: boolean;
  tasksAssigned: number;
  tasksCompleted: number;
  completionRate: number;
  aiVerifiedCount: number;
  totalOutputs: number;
  score: number;
  tier: "Top Performer" | "On Track" | "Needs Attention" | "Standby";
  metrics: EmployeePerfMetric[];
  recentWork: EmployeePerfActivity[];
}

export function getTierStyle(tier: EmployeePerformanceSummary["tier"]) {
  switch (tier) {
    case "Top Performer":
      return "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]";
    case "On Track":
      return "bg-[#F3E8FF] text-[#7E22CE] border-[#E9D5FF]";
    case "Needs Attention":
      return "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]";
    default:
      return "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  }
}

export function computeTier(
  tasksAssigned: number,
  tasksCompleted: number,
  totalOutputs: number
): { completionRate: number; score: number; tier: EmployeePerformanceSummary["tier"] } {
  const completionRate =
    tasksAssigned > 0
      ? Math.round((tasksCompleted / tasksAssigned) * 100)
      : totalOutputs > 0
      ? 100
      : 0;

  const activityBonus = Math.min(25, totalOutputs * 5);
  const score =
    tasksAssigned === 0 && totalOutputs === 0
      ? 0
      : Math.min(100, Math.round(completionRate * 0.75 + activityBonus));

  const tier: EmployeePerformanceSummary["tier"] =
    tasksAssigned === 0 && totalOutputs === 0
      ? "Standby"
      : score >= 80
      ? "Top Performer"
      : score >= 50
      ? "On Track"
      : "Needs Attention";

  return { completionRate, score, tier };
}

export function EmployeePerformanceSection({
  summaries,
}: {
  summaries: EmployeePerformanceSummary[];
}) {
  const [selected, setSelected] = useState<EmployeePerformanceSummary | null>(null);

  if (summaries.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#7E22CE]" />
          <h3 className="text-[16px] font-extrabold text-[#1E1633]">
            Real-Time Employee Performance Cards ({summaries.length})
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
          ● Live Work Synced
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaries.map((s) => (
          <div
            key={s.id}
            className="flex flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-extrabold text-[#1E1633]">
                    {s.full_name}
                  </p>
                  <p className="text-[11.5px] font-semibold text-[#7E22CE]">
                    {s.role} • {s.employee_id}
                  </p>
                  <p className="truncate text-[11px] text-[#7C718D]">
                    {s.location || "Assigned Area"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${getTierStyle(
                    s.tier
                  )}`}
                >
                  {s.tier}
                </span>
              </div>

              {/* Performance Progress Bar */}
              <div className="mt-3 rounded-xl bg-[#FAF8FC] p-3">
                <div className="flex items-center justify-between text-[11.5px] font-bold">
                  <span className="text-[#5E5272]">Performance Score</span>
                  <span className="text-[#1E1633]">{s.score}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE0F2]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7E22CE] to-[#EC4899] transition-all duration-300"
                    style={{ width: `${s.score}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#6E6182]">
                  <span>
                    Tasks: <strong>{s.tasksCompleted}</strong> / {s.tasksAssigned}
                  </span>
                  <span>
                    Records: <strong>{s.totalOutputs}</strong>
                  </span>
                  {s.aiVerifiedCount > 0 && (
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#15803D]">
                      <Sparkles className="h-3 w-3" /> {s.aiVerifiedCount} AI
                    </span>
                  )}
                </div>
              </div>

              {/* Role-Specific Work Metrics */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {s.metrics.slice(0, 4).map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[#F4EEF9] px-2.5 py-2"
                  >
                    <p className="text-[10.5px] font-medium text-[#7C718D]">{m.label}</p>
                    <p className="text-[13.5px] font-extrabold text-[#1E1633]">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelected(s)}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] py-2 text-[12px] font-bold text-[#5A155D] transition-colors hover:bg-[#F3E8FF]"
            >
              <Award className="h-3.5 w-3.5" /> View Full Work & Activity Card
            </button>
          </div>
        ))}
      </div>

      {/* Detailed Employee Performance Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE7F5] pb-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#1E1633]">
                  {selected.full_name} — Performance Card
                </h3>
                <p className="text-[12.5px] text-[#6E6182]">
                  {selected.role} • {selected.employee_id} • {selected.location || "All Areas"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-[#6E6182] hover:bg-[#F4EEF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#FAF5FF] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#6E6182]">Score</p>
                <p className="text-xl font-extrabold text-[#7E22CE]">{selected.score}%</p>
              </div>
              <div className="rounded-xl bg-[#F0FDF4] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#6E6182]">Tasks Done</p>
                <p className="text-xl font-extrabold text-[#15803D]">
                  {selected.tasksCompleted}/{selected.tasksAssigned}
                </p>
              </div>
              <div className="rounded-xl bg-[#EFF6FF] p-3 text-center">
                <p className="text-[11px] font-semibold text-[#6E6182]">Total Output</p>
                <p className="text-xl font-extrabold text-[#1D4ED8]">{selected.totalOutputs}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {selected.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-[#EFE7F5] bg-[#FAF8FC] p-3"
                >
                  <p className="text-[11px] font-semibold text-[#6E6182]">{m.label}</p>
                  <p className="mt-0.5 text-[15px] font-extrabold text-[#1E1633]">{m.value}</p>
                </div>
              ))}
            </div>

            <h4 className="mt-5 mb-2 text-[13.5px] font-extrabold text-[#1E1633]">
              Recent Verified Work & Activity ({selected.recentWork.length})
            </h4>
            <div className="space-y-2">
              {selected.recentWork.length === 0 ? (
                <p className="rounded-xl border border-[#EFE7F5] p-4 text-center text-[12.5px] text-[#7C718D]">
                  No completed tasks or field submissions recorded yet.
                </p>
              ) : (
                selected.recentWork.map((w, idx) => (
                  <div
                    key={`${w.title}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EFE7F5] p-3 text-[12px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#1E1633]">{w.title}</p>
                      <p className="text-[11px] text-[#7C718D]">{w.meta}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-bold text-[#15803D]">
                        <CheckCircle2 className="h-3 w-3" /> {w.status}
                      </span>
                      <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#7C718D]">
                        <Clock className="h-2.5 w-2.5" /> {w.date}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

