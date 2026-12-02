"use client";

import React, { useMemo, useState } from "react";
import { Award, Download, Factory, Search, Users } from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface GovtSuppliersModuleProps {
  data: SupplyChainState;
  onNavigate: (tab: string) => void;
}

export function GovtSuppliersModule({
  data,
  onNavigate,
}: GovtSuppliersModuleProps) {
  const [search, setSearch] = useState("");
  const [subTab, setSubTab] = useState<"all" | "manufacturers" | "performance">("all");

  const manufacturers = useMemo(
    () => data.partners.filter((p) => p.org_type === "Company / Manufacturer"),
    [data.partners]
  );

  const logisticsPartners = useMemo(
    () => data.partners.filter((p) => p.org_type === "Logistic Partner"),
    [data.partners]
  );

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const supplierList = useMemo(() => {
    const base =
      subTab === "manufacturers"
        ? manufacturers
        : [...manufacturers, ...warehouses, ...logisticsPartners];

    return base
      .filter((s) => {
        const q = search.trim().toLowerCase();
        return (
          !q ||
          s.org_name.toLowerCase().includes(q) ||
          (s.registration_no || "").toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q)
        );
      })
      .map((s) => {
        const pos = data.purchaseOrders.filter(
          (po) => po.manufacturer_org_id === s.id || po.manufacturer_name === s.org_name
        );
        const delivered = pos.filter((p) =>
          ["Delivered", "Completed"].includes(p.status)
        ).length;
        const perf = pos.length > 0 ? Math.round((delivered / pos.length) * 100) : 100;
        return { ...s, ordersCount: pos.length, perf };
      });
  }, [subTab, manufacturers, warehouses, logisticsPartners, search, data.purchaseOrders]);

  const exportSuppliers = () => {
    const headers = ["Name", "Type", "Registration No", "Contact", "Phone", "District", "Performance %"];
    const rows = supplierList.map((s) => [
      `"${s.org_name}"`,
      `"${s.org_type}"`,
      `"${s.registration_no || ""}"`,
      `"${s.contact_person || ""}"`,
      `"${s.phone || ""}"`,
      `"${s.district}"`,
      s.perf,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govt-suppliers-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Suppliers & Partners", icon: Users },
            { id: "manufacturers", label: "Manufacturers", icon: Factory },
            { id: "performance", label: "Performance", icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as "all" | "manufacturers" | "performance")}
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

        <button
          type="button"
          onClick={exportSuppliers}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
        >
          <Download className="h-4 w-4 text-[#7E22CE]" /> Download Report
        </button>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Partners</p>
          <p className="mt-1 text-[22px] font-extrabold">
            {manufacturers.length + warehouses.length + logisticsPartners.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Manufacturers</p>
          <p className="mt-1 text-[22px] font-extrabold">{manufacturers.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Warehouses</p>
          <p className="mt-1 text-[22px] font-extrabold">{warehouses.length}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Logistics Partners</p>
          <p className="mt-1 text-[22px] font-extrabold">{logisticsPartners.length}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Active Contracts</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.contracts.length}</p>
        </div>
      </div>

      {/* Suppliers List Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold text-[#1E1633]">
            Verified Suppliers & Supply Chain Partners ({supplierList.length})
          </h3>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, reg no, district..."
              className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2.5 pr-3">Supplier Name</th>
                <th className="py-2.5 pr-3">Type</th>
                <th className="py-2.5 pr-3">Registration No.</th>
                <th className="py-2.5 pr-3">Contact Person</th>
                <th className="py-2.5 pr-3">Location</th>
                <th className="py-2.5 pr-3">Performance</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {supplierList.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#1E1633]">{s.org_name}</td>
                  <td className="py-2.5 pr-3">{s.org_type}</td>
                  <td className="py-2.5 pr-3 text-[#5E5272]">{s.registration_no || "—"}</td>
                  <td className="py-2.5 pr-3">{s.contact_person || "—"}</td>
                  <td className="py-2.5 pr-3">{s.district}, {s.state}</td>
                  <td className="py-2.5 pr-3 font-bold text-[#16A34A]">{s.perf}%</td>
                  <td className="py-2.5 text-right">
                    {s.org_type === "Company / Manufacturer" && (
                      <button
                        type="button"
                        onClick={() => onNavigate("procurement")}
                        className="rounded-lg bg-[#F3E8FF] px-2.5 py-1 text-[11px] font-semibold text-[#7E22CE]"
                      >
                        Create PO
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {supplierList.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                    No verified suppliers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

