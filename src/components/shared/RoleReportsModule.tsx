"use client";

import React from "react";
import * as XLSX from "xlsx";
import { BarChart3, Download, Printer } from "lucide-react";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

interface RoleReportsModuleProps {
  role: string;
  reportTitle: string;
  kpis: { label: string; value: string | number; tone?: string }[];
  chartTitle: string;
  bars: { label: string; value: number }[];
  rows: Record<string, string | number>[];
  metricsSummary: Record<string, unknown>;
}

export function RoleReportsModule({
  role,
  reportTitle,
  kpis,
  chartTitle,
  bars,
  rows,
  metricsSummary,
}: RoleReportsModuleProps) {
  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
  const maxBar = Math.max(1, ...bars.map((b) => b.value));

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `${role.toLowerCase().replace(/\s+/g, "-")}-report.xlsx`);
  };

  const exportCsv = () => {
    if (rows.length === 0) return;
    const csv = [
      columns.join(","),
      ...rows.map((r) =>
        columns.map((c) => `"${String(r[c] ?? "")}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${role.toLowerCase().replace(/\s+/g, "-")}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[18px] font-extrabold text-[#1E1633]">
          <BarChart3 className="h-5 w-5 text-[#7E22CE]" /> {reportTitle}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <Download className="h-3.5 w-3.5 text-[#7E22CE]" /> Export CSV
          </button>
          <button
            type="button"
            onClick={exportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] px-3.5 py-2 text-[12px] font-semibold text-[#15803D]"
          >
            <Download className="h-3.5 w-3.5" /> Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-3.5 py-2 text-[12px] font-semibold text-white"
          >
            <Printer className="h-3.5 w-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-[#EFE9F5] bg-white p-4 shadow-xs transition-transform hover:-translate-y-0.5"
          >
            <p className="text-[11.5px] font-medium text-[#6E6182]">{k.label}</p>
            <p className="mt-1 text-[22px] font-extrabold text-[#1E1633]">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Interactive Bar Chart */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <h3 className="mb-4 text-[14.5px] font-bold text-[#1E1633]">{chartTitle}</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {bars.map((b) => {
            const pct = Math.round((b.value / maxBar) * 100);
            return (
              <div key={b.label} className="flex flex-col items-center">
                <span className="mb-1 text-[11.5px] font-bold text-[#5A155D]">
                  {b.value.toLocaleString("en-IN")}
                </span>
                <div className="flex h-28 w-10 items-end overflow-hidden rounded-xl bg-[#F3E8FF]">
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-[#5A155D] to-[#A855F7] transition-all duration-500"
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                </div>
                <span className="mt-2 text-center text-[11px] font-medium text-[#4C3E61]">
                  {b.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
          Detailed Report Records ({rows.length})
        </h3>
        {rows.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-[#7C718D]">
            No records available yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  {columns.map((c) => (
                    <th key={c} className="py-2 pr-3 font-semibold">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {rows.slice(0, 15).map((r, i) => (
                  <tr key={i}>
                    {columns.map((c) => (
                      <td key={c} className="py-2.5 pr-3">{String(r[c] ?? "")}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Gemini AI Insights */}
      <GeminiInsightsCard role={role} metricsSummary={metricsSummary} />
    </div>
  );
}

