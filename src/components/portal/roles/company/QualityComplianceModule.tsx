"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Plus, Search, Upload, X } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";

interface QualityComplianceModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
  uploadFile: (file: File, bucket: string) => Promise<string>;
}

export function QualityComplianceModule({
  data,
  runAction,
  uploadFile,
}: QualityComplianceModuleProps) {
  const [subTab, setSubTab] = useState<"overview" | "tests" | "compliance">("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showTestModal, setShowTestModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [busy, setBusy] = useState(false);

  // Quality Test Form
  const [batchId, setBatchId] = useState("");
  const [testType, setTestType] = useState("Absorbency & Leakage Test");
  const [lab, setLab] = useState("In-House QC Lab");
  const [expectedSpec, setExpectedSpec] = useState("BIS IS 5405 Compliant");
  const [actualResult, setActualResult] = useState("Passed all parameters");
  const [result, setResult] = useState<"Pass" | "Fail" | "In Progress">("Pass");
  const [reportUrl, setReportUrl] = useState("");

  // Compliance Doc Form
  const [docTitle, setDocTitle] = useState("BIS License (Sanitary Napkins)");
  const [docType, setDocType] = useState("BIS (IS 5405)");
  const [licenseNo, setLicenseNo] = useState("BIS-2026-5405");
  const [docExpiry, setDocExpiry] = useState("2028-06-30");
  const [docUrl, setDocUrl] = useState("");

  const approvedCount = data.batches.filter((b) => b.quality_status === "Approved").length;
  const testingCount = data.batches.filter((b) => b.quality_status === "Under Testing").length;
  const rejectedCount = data.batches.filter((b) => b.quality_status === "Rejected").length;

  const passedInspections = data.inspections.filter((i) => i.result === "Pass").length;
  const passRate =
    data.inspections.length > 0
      ? ((passedInspections / data.inspections.length) * 100).toFixed(1)
      : "100.0";

  const filteredBatches = useMemo(() => {
    return data.batches.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q || b.batch_no.toLowerCase().includes(q) || b.product_name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || b.quality_status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [data.batches, search, statusFilter]);

  const handleAddInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_quality_inspection", {
        batch_id: batchId || data.batches[0]?.id,
        test_type: testType,
        testing_lab: lab,
        expected_spec: expectedSpec,
        actual_result: actualResult,
        result,
        report_url: reportUrl,
      });
      setShowTestModal(false);
    } finally {
      setBusy(false);
    }
  };

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_compliance_doc", {
        title: docTitle,
        doc_type: docType,
        license_no: licenseNo,
        expiry_date: docExpiry,
        file_url: docUrl,
      });
      setShowDocModal(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Quality Overview" },
            { id: "tests", label: "Batch Quality Tests" },
            { id: "compliance", label: "Compliance & Certifications" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as "overview" | "tests" | "compliance")}
              className={`rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
                subTab === t.id
                  ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                  : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (data.batches.length > 0) setBatchId(data.batches[0].id);
              setShowTestModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add Quality Test
          </button>
          <button
            type="button"
            onClick={() => setShowDocModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54]"
          >
            <Plus className="h-4 w-4 text-[#7E22CE]" /> Upload Certificate
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Batches Tested</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.batches.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Approved</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{approvedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Under Testing</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#D97706]">{testingCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Rejected</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#DC2626]">{rejectedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Active Certifications</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.complianceDocs.length}</p>
        </div>
      </div>

      {/* Overview Grid */}
      {subTab === "overview" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Batch Quality Status */}
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Batch Quality Status ({filteredBatches.length})
              </h3>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Batch..."
                  className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                />
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-2 text-[11px] font-semibold">
              {["all", "Approved", "Under Testing", "Rejected"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === st ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {st === "all" ? `All (${data.batches.length})` : st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-2">Batch No.</th>
                    <th className="py-2 pr-2">Product</th>
                    <th className="py-2 pr-2">Mfg Date</th>
                    <th className="py-2 pr-2">Status</th>
                    <th className="py-2 text-right">Quick Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {filteredBatches.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{b.batch_no}</td>
                      <td className="py-2.5 pr-2">{b.product_name}</td>
                      <td className="py-2.5 pr-2">{b.mfg_date}</td>
                      <td className="py-2.5 pr-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            b.quality_status === "Approved"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : b.quality_status === "Rejected"
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {b.quality_status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setBatchId(b.id);
                            setShowTestModal(true);
                          }}
                          className="rounded-lg border border-[#E2D6EE] px-2.5 py-1 text-[11px] font-semibold text-[#5A155D]"
                        >
                          + Test
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Quality Test Results Donut + Compliance Status */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
                Quality Test Results
              </h3>
              <div className="flex items-center justify-between gap-4">
                <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-[10px] border-[#16A34A] text-center">
                  <span className="text-[16px] font-extrabold text-[#1E1633]">{passRate}%</span>
                  <span className="text-[9px] text-[#6E6182]">Pass Rate</span>
                </div>
                <div className="flex-1 space-y-1.5 text-[12px]">
                  <div className="flex justify-between"><span>Passed</span><strong>{passedInspections}</strong></div>
                  <div className="flex justify-between"><span>Under Testing</span><strong>{testingCount}</strong></div>
                  <div className="flex justify-between"><span>Failed</span><strong>{rejectedCount}</strong></div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
                Compliance Status
              </h3>
              <ul className="space-y-2 text-[12px]">
                {data.complianceDocs.slice(0, 5).map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 truncate">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                      {d.title}
                    </span>
                    <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                      {d.status}
                    </span>
                  </li>
                ))}
                {data.complianceDocs.length === 0 && (
                  <li className="text-[#7C718D]">No compliance certificates uploaded yet.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Tests Table */}
      {(subTab === "overview" || subTab === "tests") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Recent Quality Tests ({data.inspections.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Batch No.</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Test Type</th>
                  <th className="py-2 pr-3">Result</th>
                  <th className="py-2 text-right">Lab Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.inspections.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 pr-3">{i.inspection_date}</td>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{i.batch_no}</td>
                    <td className="py-2.5 pr-3">{i.product_name}</td>
                    <td className="py-2.5 pr-3">{i.test_type}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          i.result === "Pass"
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : i.result === "Fail"
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#FEF3C7] text-[#B45309]"
                        }`}
                      >
                        {i.result}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      {i.report_url ? (
                        <a href={i.report_url} target="_blank" rel="noreferrer" className="text-[12px] font-semibold text-[#7E22CE] hover:underline">
                          Download ↗
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "compliance" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Certificates & Regulatory Documents ({data.complianceDocs.length})
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.complianceDocs.map((d) => (
              <div key={d.id} className="rounded-xl border border-[#EFE7F5] p-4">
                <p className="font-bold text-[#1E1633]">{d.title}</p>
                <p className="text-[12px] text-[#6E6182]">{d.doc_type} • {d.license_no}</p>
                <p className="mt-1 text-[11.5px] text-[#16A34A]">Valid till: {d.expiry_date || "N/A"}</p>
                {d.file_url && (
                  <a href={d.file_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[12px] font-semibold text-[#7E22CE] hover:underline">
                    View / Download ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD QUALITY TEST MODAL */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddInspection} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Record Batch Quality Test</h3>
              <button type="button" onClick={() => setShowTestModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <select value={batchId} onChange={(e) => setBatchId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              {data.batches.map((b) => (
                <option key={b.id} value={b.id}>{b.batch_no} — {b.product_name}</option>
              ))}
            </select>
            <input required value={testType} onChange={(e) => setTestType(e.target.value)} placeholder="Test Type" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required value={lab} onChange={(e) => setLab(e.target.value)} placeholder="Testing Lab" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="grid grid-cols-2 gap-3">
              <input value={expectedSpec} onChange={(e) => setExpectedSpec(e.target.value)} placeholder="Expected Spec" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input value={actualResult} onChange={(e) => setActualResult(e.target.value)} placeholder="Actual Result" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <select value={result} onChange={(e) => setResult(e.target.value as "Pass" | "Fail" | "In Progress")} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option value="Pass">Pass (Approves Batch for Dispatch)</option>
              <option value="Fail">Fail (Rejects Batch)</option>
              <option value="In Progress">In Progress (Under Testing)</option>
            </select>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
              <Upload className="h-4 w-4" />
              <span>{reportUrl ? "Lab Report Uploaded ✓" : "Upload Lab Report"}</span>
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setReportUrl(await uploadFile(f, "quality-reports"));
                }}
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowTestModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy || data.batches.length === 0} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save Inspection</button>
            </div>
          </form>
        </div>
      )}

      {/* ADD COMPLIANCE DOC MODAL */}
      {showDocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAddDoc} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Upload Compliance Document</h3>
              <button type="button" onClick={() => setShowDocModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <input required value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Certificate Title" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input required value={docType} onChange={(e) => setDocType(e.target.value)} placeholder="Document Type (BIS, ISO, GMP)" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} placeholder="License / Certificate No." className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
              <Upload className="h-4 w-4" />
              <span>{docUrl ? "Certificate Uploaded ✓" : "Upload Certificate File"}</span>
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setDocUrl(await uploadFile(f, "compliance-documents"));
                }}
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowDocModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save Document</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
