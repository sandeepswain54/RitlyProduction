"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Users, X } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface GovtBeneficiaryModuleProps {
  org: OrganizationRecord;
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtBeneficiaryModule({
  org,
  data,
  runAction,
}: GovtBeneficiaryModuleProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("District School Awareness & Kit Drive");
  const [count, setCount] = useState("500");
  const [district, setDistrict] = useState(org.district || "Bhubaneswar");
  const [busy, setBusy] = useState(false);

  const totalBeneficiaries = data.beneficiaryLogs.reduce(
    (s, l) => s + l.beneficiary_count,
    0
  );
  const targetFy = 100000;
  const coveragePct = Math.min(100, Math.round((totalBeneficiaries / targetFy) * 1000) / 10);

  const eduBen = data.beneficiaryLogs
    .filter((l) => l.org_type === "Educational Institution")
    .reduce((s, l) => s + l.beneficiary_count, 0);
  const ngoBen = data.beneficiaryLogs
    .filter((l) => l.org_type === "NGO")
    .reduce((s, l) => s + l.beneficiary_count, 0);
  const healthBen = data.beneficiaryLogs
    .filter((l) => l.org_type === "Healthcare Organization")
    .reduce((s, l) => s + l.beneficiary_count, 0);

  const districtRows = useMemo(() => {
    const map: Record<string, number> = {};
    data.beneficiaryLogs.forEach((l) => {
      map[l.district] = (map[l.district] || 0) + l.beneficiary_count;
    });
    return Object.entries(map).map(([dist, cnt]) => ({
      district: dist,
      covered: cnt,
    }));
  }, [data.beneficiaryLogs]);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_beneficiary_log", {
        org_type: org.org_type,
        log_type: "State Program",
        title,
        beneficiary_count: Number(count),
        district,
      });
      setShowAddModal(false);
    } finally {
      setBusy(false);
    }
  };

  const downloadCsv = () => {
    const headers = ["Date", "Title", "Body Type", "District", "Beneficiaries"];
    const rows = data.beneficiaryLogs.map((l) => [
      l.log_date,
      `"${l.title}"`,
      `"${l.org_type}"`,
      `"${l.district}"`,
      l.beneficiary_count,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govt-beneficiary-coverage.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Beneficiary & Program Coverage
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Update Beneficiary Data
          </button>
          <button
            type="button"
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54]"
          >
            <Download className="h-4 w-4 text-[#7E22CE]" /> Generate Report
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Beneficiaries</p>
          <p className="mt-1 text-[20px] font-extrabold">{totalBeneficiaries.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Target (FY)</p>
          <p className="mt-1 text-[20px] font-extrabold">{targetFy.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Coverage</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#16A34A]">{coveragePct}%</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">School & College</p>
          <p className="mt-1 text-[20px] font-extrabold">{eduBen.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">NGO Outreach</p>
          <p className="mt-1 text-[20px] font-extrabold">{ngoBen.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Healthcare</p>
          <p className="mt-1 text-[20px] font-extrabold">{healthBen.toLocaleString("en-IN")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
          <h3 className="mb-3 flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
            <Users className="h-4 w-4 text-[#7E22CE]" /> Beneficiary Distribution Logs ({data.beneficiaryLogs.length})
          </h3>
          <div className="divide-y divide-[#F4EEF9] text-[12.5px]">
            {data.beneficiaryLogs.map((l) => (
              <div key={l.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-bold text-[#1E1633]">{l.title}</p>
                  <p className="text-[11.5px] text-[#6E6182]">{l.org_type} • {l.district}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#7E22CE]">{l.beneficiary_count.toLocaleString("en-IN")}</p>
                  <p className="text-[11px] text-[#7C718D]">{l.log_date}</p>
                </div>
              </div>
            ))}
            {data.beneficiaryLogs.length === 0 && (
              <p className="py-6 text-center text-[#7C718D]">No beneficiary logs recorded yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">District-wise Coverage</h3>
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">District</th>
                <th className="py-2 text-right">Covered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {districtRows.map((d) => (
                <tr key={d.district}>
                  <td className="py-2.5 pr-3 font-semibold">{d.district}</td>
                  <td className="py-2.5 text-right font-bold text-[#16A34A]">
                    {d.covered.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddLog} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Update Beneficiary Coverage</h3>
              <button type="button" onClick={() => setShowAddModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Program / Drive Title" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required type="number" value={count} onChange={(e) => setCount(e.target.value)} placeholder="Beneficiaries Reached" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

