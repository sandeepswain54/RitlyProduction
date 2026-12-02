"use client";

import React, { useState } from "react";
import { AlertTriangle, BookOpen, CheckCircle2, ClipboardCheck, Plus, XCircle } from "lucide-react";
import type { GovtOperationsState } from "@/hooks/useGovtOperations";

interface GovtReportsInspectionsModuleProps {
  ops: GovtOperationsState;
  runOp: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtReportsInspectionsModule({
  ops,
  runOp,
}: GovtReportsInspectionsModuleProps) {
  const [subTab, setSubTab] = useState<"field" | "shortages" | "inspections" | "awareness">("field");
  const [busy, setBusy] = useState(false);

  // Awareness Content Form
  const [aTitle, setATitle] = useState("");
  const [aCategory, setACategory] = useState("Basics");
  const [aLang, setALang] = useState("English");
  const [aSummary, setASummary] = useState("");
  const [aBody, setABody] = useState("");

  const shortages = ops.fieldReports.filter((r) => r.has_shortage);

  const handleAddAwareness = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runOp("create_awareness_content", {
        title: aTitle,
        category: aCategory,
        language: aLang,
        summary: aSummary,
        body: aBody,
      });
      setATitle("");
      setASummary("");
      setABody("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "field", label: `Field Reports (${ops.fieldReports.length})`, icon: ClipboardCheck },
          { id: "shortages", label: `Shortage Reports (${shortages.length})`, icon: AlertTriangle },
          { id: "inspections", label: `Inspection Monitoring (${ops.inspectionReports.length})`, icon: CheckCircle2 },
          { id: "awareness", label: `Awareness Content (${ops.awarenessContent.length})`, icon: BookOpen },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as "field" | "shortages" | "inspections" | "awareness")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
                subTab === t.id
                  ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                  : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* FIELD REPORTS & SHORTAGE REPORTS */}
      {(subTab === "field" || subTab === "shortages") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15.5px] font-bold text-[#1E1633]">
            {subTab === "shortages"
              ? "Urgent Stock Shortage Reports from Field Officers"
              : "Submitted Field Visit & Stock Reports"}
          </h3>
          <div className="space-y-3">
            {(subTab === "shortages" ? shortages : ops.fieldReports).map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EFE7F5] bg-[#FCFAFE] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[14px] font-bold text-[#1E1633]">
                      {r.report_code} — {r.institution_name} ({r.district})
                    </p>
                    <p className="text-[12px] text-[#6E6182]">
                      By {r.employee_name} • {r.product_category} • Available: <strong>{r.available_qty}</strong> • Distributed: <strong>{r.distributed_qty}</strong> • Near Expiry: {r.near_expiry_qty}
                    </p>
                    {r.has_shortage && (
                      <p className="mt-1 text-[12px] font-semibold text-[#DC2626]">
                        ⚠ Shortage Reported: {r.shortage_details || "Stock insufficient"}
                      </p>
                    )}
                    {r.remarks && <p className="mt-1 text-[12px] text-[#4C3E61]">Remarks: {r.remarks}</p>}
                    {r.photo_urls?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {r.photo_urls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            title={`Open Evidence Photo #${idx + 1}`}
                            className="group block overflow-hidden rounded-xl border border-[#E5DAF0] bg-white p-1 shadow-sm transition hover:border-[#7E22CE]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Field evidence ${idx + 1}`}
                              className="h-28 w-28 rounded-lg object-cover"
                            />
                            <span className="mt-1 block text-center text-[10.5px] font-semibold text-[#7E22CE] group-hover:underline">
                              Photo #{idx + 1} ↗
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F3E8FF] px-3 py-1 text-[11px] font-semibold text-[#7E22CE]">
                      {r.review_status}
                    </span>
                    {r.review_status === "Submitted" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            runOp("review_field_report", { id: r.id, review_status: "Approved" })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runOp("review_field_report", { id: r.id, review_status: "Rejected" })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {(subTab === "shortages" ? shortages : ops.fieldReports).length === 0 && (
              <p className="py-8 text-center text-[13px] text-[#7C718D]">
                No reports submitted from the mobile app yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* INSPECTION MONITORING */}
      {subTab === "inspections" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15.5px] font-bold text-[#1E1633]">
            Official Inspection Reports (Recorded vs Physically Verified Stock)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Institution</th>
                  <th className="py-2 pr-3">Inspector</th>
                  <th className="py-2 pr-3">Recorded</th>
                  <th className="py-2 pr-3">Verified</th>
                  <th className="py-2 pr-3">Diff</th>
                  <th className="py-2 pr-3">Outcome</th>
                  <th className="py-2 pr-3">Evidence</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {ops.inspectionReports.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{i.inspection_code}</td>
                    <td className="py-2.5 pr-3">{i.institution_name} ({i.district})</td>
                    <td className="py-2.5 pr-3">{i.employee_name}</td>
                    <td className="py-2.5 pr-3">{i.recorded_stock}</td>
                    <td className="py-2.5 pr-3 font-bold">{i.verified_stock}</td>
                    <td className={`py-2.5 pr-3 font-bold ${i.discrepancy === 0 ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
                      {i.discrepancy}
                    </td>
                    <td className="py-2.5 pr-3">{i.outcome}</td>
                    <td className="py-2.5 pr-3">
                      {i.evidence_urls?.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {i.evidence_urls.map((url, idx) => (
                            <a key={idx} href={url} target="_blank" rel="noreferrer">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={url}
                                alt={`Inspection evidence ${idx + 1}`}
                                className="h-12 w-12 rounded-lg border border-[#E5DAF0] object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#9A89AA]">—</span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      {i.review_status === "Submitted" ? (
                        <button
                          type="button"
                          onClick={() =>
                            runOp("update_inspection_action", {
                              id: i.id,
                              review_status: "Action Taken",
                              corrective_action: "Reviewed by Government Admin",
                            })
                          }
                          className="rounded-lg bg-[#7E22CE] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Mark Reviewed
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#16A34A]">✓ {i.review_status}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {ops.inspectionReports.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-[#7C718D]">
                      No inspection reports submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AWARENESS CONTENT MANAGEMENT */}
      {subTab === "awareness" && (
        <div className="space-y-4">
          <form onSubmit={handleAddAwareness} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              + Publish Menstrual Health Awareness Content (Visible in Mobile App without Login)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required value={aTitle} onChange={(e) => setATitle(e.target.value)} placeholder="Article / Topic Title" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={aCategory} onChange={(e) => setACategory(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option>Basics</option>
                <option>Hygiene</option>
                <option>Cycle Education</option>
                <option>Products</option>
                <option>Safe Usage</option>
                <option>Myths & Facts</option>
                <option>FAQ</option>
                <option>Video</option>
                <option>Quiz</option>
              </select>
              <select value={aLang} onChange={(e) => setALang(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option>English</option>
                <option>Odia</option>
                <option>Hindi</option>
              </select>
            </div>
            <input required value={aSummary} onChange={(e) => setASummary(e.target.value)} placeholder="Short summary..." className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <textarea required rows={3} value={aBody} onChange={(e) => setABody(e.target.value)} placeholder="Full educational content..." className="w-full rounded-xl border border-[#E2D6EE] p-3 text-[12.5px]" />
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Publish Content
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-2">
            {ops.awarenessContent.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#F2ECF7] p-3 text-[12.5px]">
                <div>
                  <p className="font-bold text-[#1E1633]">{a.title} ({a.category} • {a.language})</p>
                  <p className="text-[11.5px] text-[#6E6182]">{a.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runOp("toggle_awareness_publish", { id: a.id, is_published: !a.is_published })
                  }
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    a.is_published ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#B91C1C]"
                  }`}
                >
                  {a.is_published ? "Published" : "Hidden"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

