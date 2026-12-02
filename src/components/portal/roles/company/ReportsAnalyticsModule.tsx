"use client";

import React, { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Download, Printer } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

type ReportKind =
  | "production"
  | "inventory"
  | "movements"
  | "orders"
  | "contracts"
  | "dispatches"
  | "expiry"
  | "quality";

export function ReportsAnalyticsModule({ data }: { data: CompanyPortalData }) {
  const [reportKind, setReportKind] = useState<ReportKind>("production");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const rows = useMemo(() => {
    const inRange = (d?: string | null) => {
      if (!d) return true;
      const day = d.slice(0, 10);
      if (dateFrom && day < dateFrom) return false;
      if (dateTo && day > dateTo) return false;
      return true;
    };

    switch (reportKind) {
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
      case "movements":
        return data.stockMovements
          .filter((m) => inRange(m.created_at))
          .map((m) => ({
            Date: m.created_at.slice(0, 10),
            BatchNo: m.batch_no,
            Product: m.product_name,
            Type: m.transaction_type,
            Quantity: m.quantity,
            Reference: m.reference_number,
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

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, reportKind.toUpperCase());
    XLSX.writeFile(wb, `ritly-${reportKind}-report.xlsx`);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Reports & Analytics (Live Database)
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]"
          >
            <Download className="h-3.5 w-3.5 text-[#7E22CE]" /> CSV
          </button>
          <button
            type="button"
            onClick={exportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]"
          >
            <Download className="h-3.5 w-3.5 text-[#16A34A]" /> Excel (.xlsx)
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

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EFE9F5] bg-white p-4">
        <select
          value={reportKind}
          onChange={(e) => setReportKind(e.target.value as ReportKind)}
          className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px] font-semibold"
        >
          <option value="production">Production & Batch Report</option>
          <option value="inventory">Inventory Summary Report</option>
          <option value="movements">Stock Movement Report</option>
          <option value="orders">Orders Report</option>
          <option value="contracts">Contracts Report</option>
          <option value="dispatches">Dispatch & Delivery Report</option>
          <option value="expiry">Expiry Report</option>
          <option value="quality">Quality Inspection Report</option>
        </select>

        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
        />
        <span className="text-[12px] text-[#6E6182]">to</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
        />
      </div>

      {/* Report Table */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-[13px] text-[#7C718D]">
            No records found for this report & date filter.
          </p>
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
                {rows.map((r, idx) => (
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

      {/* Gemini AI Analytics */}
      <GeminiInsightsCard
        role="Company / Manufacturer"
        metricsSummary={{
          products: data.products.length,
          batches: data.batches.length,
          orders: data.orders.length,
          shipments: data.shipments.length,
          inspections: data.inspections.length,
        }}
      />
    </div>
  );
}

