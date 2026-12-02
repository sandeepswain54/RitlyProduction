"use client";

import React, { useMemo, useState } from "react";
import { Box, CheckCircle2, Search } from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface WarehouseAllocationModuleProps {
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function WarehouseAllocationModule({
  data,
  runAction,
}: WarehouseAllocationModuleProps) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredRequests = useMemo(() => {
    return data.supplyRequests.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.request_no.toLowerCase().includes(q) ||
        r.requester_name.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q);
      const matchType = typeFilter === "all" || r.requester_type === typeFilter;
      const matchStatus = statusFilter === "all" || r.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [data.supplyRequests, search, typeFilter, statusFilter]);

  const totalAllocatedQty = data.supplyRequests
    .filter((r) => r.status !== "Pending" && r.status !== "Rejected")
    .reduce((s, r) => s + r.quantity, 0);
  const pendingCount = data.supplyRequests.filter((r) => r.status === "Pending").length;
  const completedCount = data.supplyRequests.filter((r) =>
    ["Allocated", "In Transit", "Delivered"].includes(r.status)
  ).length;

  const handleApproveAllocation = async (requestId: string) => {
    setBusy(true);
    try {
      await runAction("mark_request_allocated", { request_id: requestId });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Allocations</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.supplyRequests.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Allocated Quantity</p>
          <p className="mt-1 text-[22px] font-extrabold">{totalAllocatedQty.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Pending Approval</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#DC2626]">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Approved / Dispatched</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{completedCount}</p>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
            <Box className="h-4 w-4 text-[#7E22CE]" /> Allocation Requests ({filteredRequests.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
              <option value="all">All Institution Types</option>
              <option value="Educational Institution">Educational Institution</option>
              <option value="NGO">NGO</option>
              <option value="Healthcare Organization">Healthcare Organization</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]">
              <option value="all">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Allocated">Allocated</option>
              <option value="In Transit">In Transit</option>
              <option value="Delivered">Delivered</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Allocation No..." className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]" />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Allocation No.</th>
                <th className="py-2 pr-3">Institution / Body</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Product</th>
                <th className="py-2 pr-3">Allocated Qty</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {filteredRequests.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{r.request_no}</td>
                  <td className="py-2.5 pr-3">{r.requester_name} ({r.district})</td>
                  <td className="py-2.5 pr-3">{r.requester_type}</td>
                  <td className="py-2.5 pr-3">{r.product_name}</td>
                  <td className="py-2.5 pr-3">{r.quantity.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3 font-semibold text-[#7E22CE]">{r.status}</td>
                  <td className="py-2.5 text-right">
                    {r.status === "Pending" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleApproveAllocation(r.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve Allocation
                      </button>
                    ) : (
                      <span className="text-[11.5px] font-semibold text-[#16A34A]">✓ {r.status}</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredRequests.length === 0 && (
                <tr><td colSpan={7} className="py-8 text-center text-[#7C718D]">No allocation requests found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

