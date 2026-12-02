"use client";

import React, { useState } from "react";
import { Plus, Upload, X } from "lucide-react";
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
  const [subTab, setSubTab] = useState<"inspections" | "compliance">("inspections");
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
  const [docTitle, setDocTitle] = useState("ISO 9001:2015 Certificate");
  const [docType, setDocType] = useState("ISO Certification");
  const [licenseNo, setLicenseNo] = useState("ISO-2026-8841");
  const [docExpiry, setDocExpiry] = useState("2028-12-31");
  const [docUrl, setDocUrl] = useState("");

  const passedCount = data.inspections.filter((i) => i.result === "Pass").length;
  const passRate =
    data.inspections.length > 0
      ? ((passedCount / data.inspections.length) * 100).toFixed(1)
      : "100.0";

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("inspections")}
            className={`rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "inspections"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            Batch Quality Inspections
          </button>
          <button
            type="button"
            onClick={() => setSubTab("compliance")}
            className={`rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "compliance"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            Compliance & Certifications
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === "inspections") {
              if (data.batches.length > 0) setBatchId(data.batches[0].id);
              setShowTestModal(true);
            } else {
              setShowDocModal(true);
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {subTab === "inspections" ? "Add Quality Test" : "Upload Certificate"}
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Inspections Logged</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.inspections.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Pass Rate</p>
          <p className="mt-1 text-[22px] font-extrabold">{passRate}%</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Rejected Batches</p>
          <p className="mt-1 text-[22px] font-extrabold">
            {data.batches.filter((b) => b.quality_status === "Rejected").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Active Certificates</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.complianceDocs.length}</p>
        </div>
      </div>

      {subTab === "inspections" ? (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Batch Quality Test Results ({data.inspections.length})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Batch No.</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Test Type</th>
                  <th className="py-2 pr-3">Lab</th>
                  <th className="py-2 pr-3">Result</th>
                  <th className="py-2 text-right">Lab Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.inspections.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{i.batch_no}</td>
                    <td className="py-2.5 pr-3">{i.product_name}</td>
                    <td className="py-2.5 pr-3">{i.test_type}</td>
                    <td className="py-2.5 pr-3">{i.testing_lab}</td>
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
                {data.inspections.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#7C718D]">
                      No quality inspections recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Compliance Documents & Licenses ({data.complianceDocs.length})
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

