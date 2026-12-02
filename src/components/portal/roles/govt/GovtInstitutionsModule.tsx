"use client";

import React, { useMemo, useState } from "react";
import { Building2, Download, Plus, Search, X } from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface GovtInstitutionsModuleProps {
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtInstitutionsModule({
  data,
  runAction,
}: GovtInstitutionsModuleProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [instId, setInstId] = useState("");
  const [whId, setWhId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("5000");
  const [busy, setBusy] = useState(false);

  const institutions = useMemo(
    () =>
      data.partners.filter((p) =>
        ["Educational Institution", "NGO", "Healthcare Organization"].includes(p.org_type)
      ),
    [data.partners]
  );

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const filteredInst = useMemo(() => {
    return institutions.filter((i) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        i.org_name.toLowerCase().includes(q) ||
        i.district.toLowerCase().includes(q);
      const matchType = typeFilter === "all" || i.org_type === typeFilter;
      return matchSearch && matchType;
    });
  }, [institutions, search, typeFilter]);

  const eduCount = institutions.filter((i) => i.org_type === "Educational Institution").length;
  const ngoCount = institutions.filter((i) => i.org_type === "NGO").length;
  const healthCount = institutions.filter((i) => i.org_type === "Healthcare Organization").length;

  const districtCoverage = useMemo(() => {
    const map: Record<string, number> = {};
    institutions.forEach((i) => {
      map[i.district] = (map[i.district] || 0) + 1;
    });
    return Object.entries(map).slice(0, 5);
  }, [institutions]);

  const handleAllocateSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    const inst = institutions.find((i) => i.id === instId) || institutions[0];
    const wh = warehouses.find((w) => w.id === whId) || warehouses[0];
    if (!inst) return;

    setBusy(true);
    try {
      await runAction("create_supply_request", {
        org_id: inst.id,
        requester_name: inst.org_name,
        requester_type: inst.org_type,
        warehouse_org_id: wh?.id || null,
        warehouse_name: wh?.org_name || "Central Warehouse",
        product_name: productName,
        quantity: Number(qty),
        district: inst.district,
      });
      setShowAllocModal(false);
    } finally {
      setBusy(false);
    }
  };

  const downloadList = () => {
    const headers = ["Name", "Type", "District", "State", "Registration No", "Status"];
    const rows = filteredInst.map((i) => [
      `"${i.org_name}"`,
      `"${i.org_type}"`,
      `"${i.district}"`,
      `"${i.state}"`,
      `"${i.registration_no || ""}"`,
      i.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govt-institutions-list.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Institution, NGO & Healthcare Management
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (institutions.length > 0) setInstId(institutions[0].id);
              setShowAllocModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Allocate Supply
          </button>
          <button
            type="button"
            onClick={downloadList}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54]"
          >
            <Download className="h-4 w-4 text-[#7E22CE]" /> Download List
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Institutions</p>
          <p className="mt-1 text-[22px] font-extrabold">{institutions.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Schools & Colleges</p>
          <p className="mt-1 text-[22px] font-extrabold">{eduCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">NGOs</p>
          <p className="mt-1 text-[22px] font-extrabold">{ngoCount}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Healthcare Facilities</p>
          <p className="mt-1 text-[22px] font-extrabold">{healthCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Supply Requests</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.supplyRequests.length}</p>
        </div>
      </div>

      {/* Institution List + Right Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-bold text-[#1E1633]">
              Verified Institutions ({filteredInst.length})
            </h3>
            <div className="flex gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
              >
                <option value="all">All Types</option>
                <option value="Educational Institution">Educational Institution</option>
                <option value="NGO">NGO</option>
                <option value="Healthcare Organization">Healthcare Organization</option>
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, district..."
                  className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">Institution Name</th>
                  <th className="py-2 pr-2">Type</th>
                  <th className="py-2 pr-2">District</th>
                  <th className="py-2 pr-2">Reg. No.</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredInst.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2.5 pr-2 font-bold text-[#1E1633]">{i.org_name}</td>
                    <td className="py-2.5 pr-2">{i.org_type}</td>
                    <td className="py-2.5 pr-2">{i.district}</td>
                    <td className="py-2.5 pr-2 text-[#6E6182]">{i.registration_no || "—"}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setInstId(i.id);
                          setShowAllocModal(true);
                        }}
                        className="rounded-lg bg-[#F3E8FF] px-2.5 py-1 text-[11px] font-semibold text-[#7E22CE]"
                      >
                        Allocate
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredInst.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#7C718D]">
                      No verified institutions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
              <Building2 className="h-4 w-4 text-[#7E22CE]" /> Coverage by District
            </h3>
            <div className="space-y-2.5 text-[12px]">
              {districtCoverage.map(([dist, count]) => (
                <div key={dist} className="flex items-center justify-between">
                  <span className="font-semibold text-[#3C2B54]">{dist}</span>
                  <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 font-bold text-[#7E22CE]">
                    {count} facilities
                  </span>
                </div>
              ))}
              {districtCoverage.length === 0 && (
                <p className="text-[#7C718D]">No district data yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ALLOCATE SUPPLY MODAL */}
      {showAllocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAllocateSupply} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Allocate Supply to Institution</h3>
              <button type="button" onClick={() => setShowAllocModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <select value={instId} onChange={(e) => setInstId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              {institutions.map((i) => (
                <option key={i.id} value={i.id}>{i.org_name} ({i.district})</option>
              ))}
            </select>
            <select value={whId} onChange={(e) => setWhId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option value="">Central Warehouse</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.org_name}</option>
              ))}
            </select>
            <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Sanitary Pads</option>
              <option>Reusable Cloth Pads</option>
              <option>Menstrual Cups</option>
            </select>
            <input type="number" required value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Quantity" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAllocModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy || institutions.length === 0} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Allocating..." : "Send Supply Order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

