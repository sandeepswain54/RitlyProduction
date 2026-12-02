"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Download, Eye, Printer } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

type ReportKind =
  | "overview"
  | "production"
  | "inventory"
  | "orders"
  | "dispatches"
  | "quality"
  | "contracts"
  | "expiry";

export function ReportsAnalyticsModule({ data }: { data: CompanyPortalData }) {
  const [reportKind, setReportKind] = useState<ReportKind>("overview");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [nowTs] = useState(() => Date.now());

  const totalProduction = data.batches.reduce((s, b) => s + b.quantity, 0);
  const totalDispatched = data.batches.reduce((s, b) => s + b.dispatched_qty, 0);
  const availableStock = data.batches.reduce((s, b) => s + b.available_qty, 0);
  const nearExpiry = data.batches
    .filter((b) => {
      const d = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
      return d >= 0 && d <= 60;
    })
    .reduce((s, b) => s + b.available_qty, 0);
  const deliveredShipments = data.shipments.filter((s) => s.status === "Delivered").length;
  const onTimePct =
    data.shipments.length > 0
      ? ((deliveredShipments / data.shipments.length) * 100).toFixed(1)
      : "100.0";

  const buyerFulfillment = useMemo(() => {
    const types = ["Government", "NGO", "Institution", "Healthcare"];
    return types.map((t) => {
      const matching = data.orders.filter((o) =>
        o.buyer_type.toLowerCase().includes(t.toLowerCase())
      );
      const avg =
        matching.length > 0
          ? Math.round(matching.reduce((s, o) => s + (o.fulfillment_pct || 0), 0) / matching.length)
          : 0;
      return { type: t, pct: avg };
    });
  }, [data.orders]);

  const rows = useMemo(() => {
    const inRange = (d?: string | null) => {
      if (!d) return true;
      const day = d.slice(0, 10);
      if (dateFrom && day < dateFrom) return false;
      if (dateTo && day > dateTo) return false;
      return true;
    };

    switch (reportKind) {
      case "overview":
      case "production":
      case "inventory":
        return data.batches
          .filter((b) => inRange(b.mfg_date))
          .map((b) => ({
            BatchNo: b.batch_no,
            Product: b.product_name,
            MfgDate: b.mfg_date,
            ExpiryDate: b.expiry_date,
            Produced: b.quantity,
            Available: b.available_qty,
            Dispatched: b.dispatched_qty,
            Quality: b.quality_status,
          }));
      case "orders":
        return data.orders
          .filter((o) => inRange(o.created_at))
          .map((o) => ({
            OrderNo: o.po_number,
            Buyer: o.buyer_name,
            Product: o.product_name,
            Quantity: o.quantity,
            Value: o.order_value,
            Fulfillment: `${o.fulfillment_pct}%`,
            Status: o.status,
          }));
      case "contracts":
        return data.contracts.map((c) => ({
          ContractNo: c.contract_number,
          Buyer: c.buyer_name,
          Start: c.start_date,
          End: c.end_date,
          Products: c.products_covered,
          Value: c.total_value,
          Status: c.status,
        }));
      case "dispatches":
        return data.shipments
          .filter((s) => inRange(s.created_at))
          .map((s) => ({
            ShipmentNo: s.shipment_no,
            OrderRef: s.reference_no,
            Destination: s.destination_name,
            Product: s.product_name,
            Quantity: s.quantity,
            Status: s.status,
          }));
      case "expiry":
        return data.batches.map((b) => ({
          BatchNo: b.batch_no,
          Product: b.product_name,
          ExpiryDate: b.expiry_date,
          AvailableStock: b.available_qty,
          Status: b.status,
        }));
      case "quality":
        return data.inspections.map((i) => ({
          Date: i.inspection_date,
          BatchNo: i.batch_no,
          Product: i.product_name,
          Test: i.test_type,
          Lab: i.testing_lab,
          Result: i.result,
        }));
    }
  }, [data, reportKind, dateFrom, dateTo]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];

  const exportExcel = (kind = reportKind) => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, kind.toUpperCase());
    XLSX.writeFile(wb, `ritly-${kind}-report.xlsx`);
  };

  const exportCsv = () => {
    if (rows.length === 0) return;
    const csv = [
      columns.join(","),
      ...rows.map((r) =>
        columns.map((c) => `"${String((r as Record<string, unknown>)[c] ?? "")}"`).join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ritly-${reportKind}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "overview", label: "Overview" },
            { id: "production", label: "Production" },
            { id: "inventory", label: "Inventory" },
            { id: "orders", label: "Orders" },
            { id: "dispatches", label: "Dispatch & Delivery" },
            { id: "quality", label: "Quality" },
            { id: "contracts", label: "Contracts" },
            { id: "expiry", label: "Expiry" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setReportKind(t.id as ReportKind)}
              className={`rounded-xl px-3.5 py-2 text-[12px] font-semibold ${
                reportKind === t.id
                  ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                  : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] bg-white px-2.5 text-[12px]" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-9 rounded-xl border border-[#E2D6EE] bg-white px-2.5 text-[12px]" />
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Production</p>
          <p className="mt-1 text-[19px] font-extrabold">{totalProduction.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Dispatched</p>
          <p className="mt-1 text-[19px] font-extrabold">{totalDispatched.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Total Orders</p>
          <p className="mt-1 text-[19px] font-extrabold">{data.orders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Available Stock</p>
          <p className="mt-1 text-[19px] font-extrabold">{availableStock.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5">
          <p className="text-[11px] text-[#5E5272]">Near Expiry</p>
          <p className="mt-1 text-[19px] font-extrabold">{nearExpiry.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-3.5">
          <p className="text-[11px] text-[#5E5272]">On-time Delivery</p>
          <p className="mt-1 text-[19px] font-extrabold">{onTimePct}%</p>
        </div>
      </div>

      {/* Order Fulfilment by Buyer Type + Export & Share */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
            Order Fulfilment by Buyer Type
          </h3>
          <div className="grid grid-cols-4 gap-4 pt-2">
            {buyerFulfillment.map((b) => (
              <div key={b.type} className="flex flex-col items-center">
                <span className="mb-1 text-[12px] font-bold text-[#5A155D]">{b.pct}%</span>
                <div className="flex h-28 w-10 items-end overflow-hidden rounded-xl bg-[#F3E8FF]">
                  <div className="w-full rounded-t-xl bg-[#7E22CE]" style={{ height: `${b.pct}%` }} />
                </div>
                <span className="mt-2 text-[11.5px] font-medium text-[#4C3E61]">{b.type}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4 space-y-3">
          <h3 className="text-[14.5px] font-bold text-[#1E1633]">Export & Share</h3>
          <div className="grid grid-cols-1 gap-2">
            <button type="button" onClick={() => window.print()} className="flex items-center justify-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] py-2.5 text-[12.5px] font-semibold text-[#B91C1C]">
              <Printer className="h-4 w-4" /> Export as PDF / Print
            </button>
            <button type="button" onClick={() => exportExcel()} className="flex items-center justify-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#ECFDF3] py-2.5 text-[12.5px] font-semibold text-[#15803D]">
              <Download className="h-4 w-4" /> Export as Excel (.xlsx)
            </button>
            <button type="button" onClick={exportCsv} className="flex items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] py-2.5 text-[12.5px] font-semibold text-[#1D4ED8]">
              <Download className="h-4 w-4" /> Export as CSV
            </button>
          </div>
        </div>
      </div>

      {/* Report Data Table + Quick Reports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633] capitalize">
            {reportKind} Report ({rows.length} rows)
          </h3>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-[#7C718D]">No records for this report.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    {columns.map((col) => (
                      <th key={col} className="py-2 pr-3 font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {rows.slice(0, 15).map((r, idx) => (
                    <tr key={idx}>
                      {columns.map((col) => (
                        <td key={col} className="py-2.5 pr-3">
                          {String((r as Record<string, unknown>)[col] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Quick Reports</h3>
          <div className="grid grid-cols-2 gap-2 text-[12px] font-semibold">
            {(
              [
                ["production", "Production Report"],
                ["inventory", "Inventory Report"],
                ["orders", "Orders Report"],
                ["dispatches", "Dispatch Report"],
                ["quality", "Quality Report"],
                ["contracts", "Contract Report"],
                ["expiry", "Expiry Report"],
              ] as [ReportKind, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setReportKind(k)}
                className="flex items-center justify-between rounded-xl bg-[#F7F1FC] p-3 text-left text-[#5A155D] hover:bg-[#EFE2F7]"
              >
                <span>{label}</span>
                <Eye className="h-3.5 w-3.5 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <GeminiInsightsCard
        role="Company / Manufacturer"
        metricsSummary={{
          totalProduction,
          totalDispatched,
          availableStock,
          nearExpiry,
          orders: data.orders.length,
          shipments: data.shipments.length,
        }}
      />
    </div>
  );
}
