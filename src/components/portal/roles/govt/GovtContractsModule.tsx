"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, FileText, Plus, Search, Upload, X } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface GovtContractsModuleProps {
  org: OrganizationRecord;
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtContractsModule({
  org,
  data,
  runAction,
}: GovtContractsModuleProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [busy, setBusy] = useState(false);

  // Create Contract Form
  const [supplierId, setSupplierId] = useState("");
  const [startDate, setStartDate] = useState("2026-04-01");
  const [endDate, setEndDate] = useState("2027-03-31");
  const [productsCovered, setProductsCovered] = useState("Sanitary Pads, Menstrual Cups");
  const [agreedQty, setAgreedQty] = useState("200000");
  const [unitPrice, setUnitPrice] = useState("20");
  const [docUrl, setDocUrl] = useState("");

  const manufacturers = useMemo(
    () => data.partners.filter((p) => p.org_type === "Company / Manufacturer"),
    [data.partners]
  );

  const filteredContracts = useMemo(() => {
    return data.contracts.filter((c) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.contract_number.toLowerCase().includes(q) ||
        c.buyer_name.toLowerCase().includes(q) ||
        c.products_covered.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [data.contracts, search, statusFilter]);

  const selectedContract =
    data.contracts.find((c) => c.id === selectedId) ||
    filteredContracts[0] ||
    null;

  const totalValue = data.contracts.reduce(
    (s, c) => s + Number(c.total_value || 0),
    0
  );
  const activeCount = data.contracts.filter((c) => c.status === "Active").length;
  const expiringCount = data.contracts.filter((c) => c.status === "Expiring Soon").length;
  const completedCount = data.contracts.filter((c) => c.status === "Expired").length;

  const handleUploadDoc = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "contract-documents");
    const res = await fetch("/api/storage/upload", { method: "POST", body: fd });
    if (res.ok) {
      const j = await res.json();
      setDocUrl(j.url);
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    const mfg = manufacturers.find((m) => m.id === supplierId) || manufacturers[0];
    setBusy(true);
    try {
      await runAction("create_govt_contract", {
        company_id: mfg?.id || org.id,
        buyer_name: mfg?.org_name || org.org_name,
        start_date: startDate,
        end_date: endDate,
        products_covered: productsCovered,
        agreed_quantity: Number(agreedQty),
        unit_price: Number(unitPrice),
        document_url: docUrl,
      });
      setShowCreateModal(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Contracts & Agreements
        </h2>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Contract
        </button>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Contracts</p>
          <p className="mt-1 text-[20px] font-extrabold">{data.contracts.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Contract Value</p>
          <p className="mt-1 text-[17px] font-extrabold">₹{totalValue.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Active Contracts</p>
          <p className="mt-1 text-[20px] font-extrabold">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Expiring Soon</p>
          <p className="mt-1 text-[20px] font-extrabold">{expiringCount}</p>
        </div>
        <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Completed</p>
          <p className="mt-1 text-[20px] font-extrabold">{completedCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Under Review</p>
          <p className="mt-1 text-[20px] font-extrabold">
            {data.contracts.filter((c) => c.status === "Draft").length}
          </p>
        </div>
      </div>

      {/* Contracts Table + Right Details Panel */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          className={`rounded-2xl border border-[#EFE9F5] bg-white p-5 ${
            selectedContract ? "xl:col-span-8" : "xl:col-span-12"
          }`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {["all", "Active", "Expiring Soon", "Expired"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === st ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {st === "all" ? `All Contracts (${data.contracts.length})` : st}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Contract No..."
                className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">Contract No.</th>
                  <th className="py-2 pr-2">Supplier / Partner</th>
                  <th className="py-2 pr-2">Period</th>
                  <th className="py-2 pr-2">Products Covered</th>
                  <th className="py-2 pr-2">Contract Value</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredContracts.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer ${
                      selectedContract?.id === c.id ? "bg-[#FAF5FF]" : "hover:bg-[#FCF9FE]"
                    }`}
                  >
                    <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{c.contract_number}</td>
                    <td className="py-2.5 pr-2">{c.buyer_name}</td>
                    <td className="py-2.5 pr-2">{c.start_date} → {c.end_date}</td>
                    <td className="py-2.5 pr-2">{c.products_covered}</td>
                    <td className="py-2.5 pr-2">₹{Number(c.total_value).toLocaleString("en-IN")}</td>
                    <td className="py-2">
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#15803D]">
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredContracts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#7C718D]">
                      No contracts found. Click + Create Contract to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Contract Details Panel */}
        {selectedContract && (
          <aside className="rounded-2xl border border-[#EFE9F5] bg-white p-5 xl:col-span-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <div>
                <h3 className="text-[15px] font-bold text-[#1E1633]">Contract Details</h3>
                <p className="text-[12px] font-bold text-[#5A155D]">
                  {selectedContract.contract_number}
                </p>
              </div>
              <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                {selectedContract.status}
              </span>
            </div>

            <dl className="space-y-2 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-[#6E6182]">Partner</dt><dd className="font-semibold">{selectedContract.buyer_name}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Period</dt><dd className="font-semibold">{selectedContract.start_date} → {selectedContract.end_date}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Agreed Qty</dt><dd className="font-semibold">{selectedContract.agreed_quantity.toLocaleString("en-IN")} pkts</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Contract Value</dt><dd className="font-bold text-[#5A155D]">₹{Number(selectedContract.total_value).toLocaleString("en-IN")}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Payment Terms</dt><dd className="font-semibold">{selectedContract.payment_terms}</dd></div>
            </dl>

            <div className="border-t border-[#EFE7F5] pt-3">
              <p className="mb-2 text-[12.5px] font-bold text-[#1E1633]">Milestones & Deliverables</p>
              <div className="space-y-1.5 text-[12px]">
                <p className="flex items-center gap-1.5 text-[#15803D]"><CheckCircle2 className="h-3.5 w-3.5" /> Contract Signed ({selectedContract.start_date})</p>
                <p className="flex items-center gap-1.5 text-[#5E5272]"><FileText className="h-3.5 w-3.5 text-[#7E22CE]" /> Products: {selectedContract.products_covered}</p>
              </div>
            </div>

            {selectedContract.document_url && (
              <a
                href={selectedContract.document_url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-[#DFD2EC] py-2 text-center text-[12.5px] font-semibold text-[#7E22CE] hover:bg-[#FAF5FF]"
              >
                Download Signed Contract ↗
              </a>
            )}
          </aside>
        )}
      </div>

      {/* CREATE CONTRACT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateContract} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Create Government Supply Contract</h3>
              <button type="button" onClick={() => setShowCreateModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Supplier / Manufacturer</label>
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option value="">Select Manufacturer</option>
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.id}>{m.org_name} ({m.district})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Start Date</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Products Covered</label>
                <input required value={productsCovered} onChange={(e) => setProductsCovered(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Agreed Quantity</label>
                <input type="number" required value={agreedQty} onChange={(e) => setAgreedQty(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Unit Price (₹)</label>
                <input type="number" required value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
                  <Upload className="h-4 w-4" />
                  <span>{docUrl ? "Contract PDF Uploaded ✓" : "Upload Contract PDF"}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadDoc(f);
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreateModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save Contract</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

