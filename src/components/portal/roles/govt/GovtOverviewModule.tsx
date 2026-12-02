"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Download,
  Factory,
  MapPin,
  Plus,
  ShoppingCart,
  Truck,
} from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";

interface GovtOverviewModuleProps {
  data: SupplyChainState;
  onNavigate: (tab: string) => void;
}

export function GovtOverviewModule({
  data,
  onNavigate,
}: GovtOverviewModuleProps) {
  const [nowTs] = useState(() => Date.now());

  const manufacturers = useMemo(
    () => data.partners.filter((p) => p.org_type === "Company / Manufacturer"),
    [data.partners]
  );
  const institutions = useMemo(
    () =>
      data.partners.filter((p) =>
        ["Educational Institution", "NGO", "Healthcare Organization"].includes(
          p.org_type
        )
      ),
    [data.partners]
  );

  const totalProcured = data.purchaseOrders.reduce((s, p) => s + p.quantity, 0);
  const totalOrderValue = data.purchaseOrders.reduce(
    (s, p) => s + Number(p.order_value || 0),
    0
  );
  const deliveredCount = data.purchaseOrders.filter((p) =>
    ["Delivered", "Completed"].includes(p.status)
  ).length;
  const inTransitCount = data.purchaseOrders.filter(
    (p) => p.status === "In Transit"
  ).length;
  const pendingCount = data.purchaseOrders.filter((p) =>
    ["New", "In Progress"].includes(p.status)
  ).length;
  const fulfilmentPct =
    data.purchaseOrders.length > 0
      ? ((deliveredCount / data.purchaseOrders.length) * 100).toFixed(1)
      : "100.0";

  // Warehouse inventory summary
  const whTotal = data.warehouseStock.reduce((s, w) => s + w.total_qty, 0);
  const whUsable = data.warehouseStock.reduce((s, w) => s + w.available_qty, 0);
  const whNearExpiry = data.warehouseStock
    .filter((w) => {
      if (!w.expiry_date) return false;
      const d = Math.ceil((new Date(w.expiry_date).getTime() - nowTs) / 86400000);
      return d >= 0 && d <= 60;
    })
    .reduce((s, w) => s + w.available_qty, 0);
  const whExpired = data.warehouseStock
    .filter((w) => w.expiry_date && new Date(w.expiry_date).getTime() < nowTs)
    .reduce((s, w) => s + w.available_qty, 0);

  const downloadReport = () => {
    const headers = ["PO No", "Supplier", "Warehouse", "Product", "Qty", "Value", "Status"];
    const rows = data.purchaseOrders.map((po) => [
      po.po_number,
      `"${po.manufacturer_name}"`,
      `"${po.warehouse_name}"`,
      `"${po.product_name}"`,
      po.quantity,
      po.order_value,
      po.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govt-procurement-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">Products Procured</span>
            <ShoppingCart className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {totalProcured.toLocaleString("en-IN")}
          </p>
          <p className="text-[10.5px] font-semibold text-[#16A34A]">Live Packets</p>
        </div>

        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">Active Suppliers</span>
            <Factory className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {manufacturers.length}
          </p>
          <p className="text-[10.5px] text-[#6E6182]">Verified Manufacturers</p>
        </div>

        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">Active Orders</span>
            <ShoppingCart className="h-4 w-4 text-[#DB2777]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {data.purchaseOrders.length}
          </p>
          <p className="text-[10.5px] text-[#6E6182]">
            ₹{totalOrderValue.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">In Transit</span>
            <Truck className="h-4 w-4 text-[#D97706]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {inTransitCount}
          </p>
          <p className="text-[10.5px] text-[#6E6182]">Live Dispatches</p>
        </div>

        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">Delivered</span>
            <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {deliveredCount}
          </p>
          <p className="text-[10.5px] text-[#15803D]">Completed POs</p>
        </div>

        <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#5E5272]">Institutions Covered</span>
            <Building2 className="h-4 w-4 text-[#7E22CE]" />
          </div>
          <p className="mt-1.5 text-[20px] font-extrabold text-[#1A132B]">
            {institutions.length}
          </p>
          <p className="text-[10.5px] text-[#6E6182]">Schools, NGOs & PHCs</p>
        </div>
      </div>

      {/* Supply Chain Overview Map + Order Fulfilment Donut + Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
              <MapPin className="h-4 w-4 text-[#7E22CE]" /> Supply Chain Overview (OpenStreetMap)
            </h3>
          </div>
          <OpenStreetMapView
            heightClass="h-48"
            markers={[
              { id: "bbsr", label: "Bhubaneswar State Hub", lat: 20.2961, lng: 85.8245, color: "#7E22CE" },
              ...data.shipments.map((s) => ({
                id: s.id,
                label: `${s.shipment_no}: ${s.destination_name}`,
                lat: s.dest_lat,
                lng: s.dest_lng,
                color: s.status === "Delivered" ? "#16A34A" : "#DB2777",
              })),
            ]}
            routes={data.shipments.map((s) => ({
              from: [s.origin_lat, s.origin_lng],
              to: [s.dest_lat, s.dest_lng],
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
            Order Fulfilment Status
          </h3>
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-[12px] border-[#7E22CE] text-center">
              <span className="text-[17px] font-extrabold text-[#1E1633]">{fulfilmentPct}%</span>
              <span className="text-[9.5px] text-[#6E6182]">Fulfilment</span>
            </div>
            <ul className="flex-1 space-y-2 text-[12px]">
              <li className="flex justify-between">
                <span className="text-[#5E5272]">● Delivered</span>
                <strong>{deliveredCount}</strong>
              </li>
              <li className="flex justify-between">
                <span className="text-[#7E22CE]">● In Transit</span>
                <strong>{inTransitCount}</strong>
              </li>
              <li className="flex justify-between">
                <span className="text-[#D97706]">● Pending</span>
                <strong>{pendingCount}</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3 space-y-2">
          <h3 className="mb-2 text-[14.5px] font-bold text-[#1E1633]">Quick Actions</h3>
          <button
            type="button"
            onClick={() => onNavigate("procurement")}
            className="flex w-full items-center gap-2 rounded-xl border border-[#D8B4FE] bg-[#FAF5FF] px-3.5 py-2 text-[12.5px] font-bold text-[#5A155D] hover:bg-[#F3E8FF]"
          >
            <Plus className="h-4 w-4" /> Create Purchase Order
          </button>
          <button
            type="button"
            onClick={() => onNavigate("suppliers")}
            className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-3.5 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
          >
            <Factory className="h-4 w-4 text-[#7E22CE]" /> View Manufacturers
          </button>
          <button
            type="button"
            onClick={() => onNavigate("contracts")}
            className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-3.5 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
          >
            <Building2 className="h-4 w-4 text-[#7E22CE]" /> Manage Contracts
          </button>
          <button
            type="button"
            onClick={downloadReport}
            className="flex w-full items-center gap-2 rounded-xl border border-[#EFE7F5] px-3.5 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF8FC]"
          >
            <Download className="h-4 w-4 text-[#7E22CE]" /> Download Reports
          </button>
        </div>
      </div>

      {/* Inventory at Govt Warehouses + Alerts & Notifications */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
          <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
            Inventory at Government Warehouses
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#F3EEFF] p-3.5 text-center">
              <p className="text-[18px] font-extrabold text-[#1E1633]">
                {whTotal.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#6E6182]">Total Stock</p>
            </div>
            <div className="rounded-xl bg-[#ECF9F0] p-3.5 text-center">
              <p className="text-[18px] font-extrabold text-[#15803D]">
                {whUsable.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#6E6182]">Usable Stock</p>
            </div>
            <div className="rounded-xl bg-[#FFF6EB] p-3.5 text-center">
              <p className="text-[18px] font-extrabold text-[#D97706]">
                {whNearExpiry.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#6E6182]">Near Expiry</p>
            </div>
            <div className="rounded-xl bg-[#FFF0F5] p-3.5 text-center">
              <p className="text-[18px] font-extrabold text-[#DC2626]">
                {whExpired.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-[#6E6182]">Expired Stock</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
          <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
            <Bell className="h-4 w-4 text-[#EF4444]" /> Alerts & Notifications
          </h3>
          <div className="space-y-2 text-[12px]">
            {whNearExpiry > 0 && (
              <div className="flex items-start gap-2 rounded-xl bg-[#FEF3C7] p-2.5 text-[#92400E]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{whNearExpiry.toLocaleString("en-IN")} packets near expiry in warehouses</span>
              </div>
            )}
            {data.supplyRequests.filter((r) => r.status === "Pending").length > 0 && (
              <div className="flex items-start gap-2 rounded-xl bg-[#EFF6FF] p-2.5 text-[#1E40AF]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {data.supplyRequests.filter((r) => r.status === "Pending").length} pending supply requests from Institutions/NGOs
                </span>
              </div>
            )}
            {whNearExpiry === 0 && data.supplyRequests.filter((r) => r.status === "Pending").length === 0 && (
              <p className="py-4 text-center text-[#16A34A] font-medium">
                ✓ All supply chain operations running smoothly.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-[#1E1633]">Recent Orders</h3>
          <button
            type="button"
            onClick={() => onNavigate("procurement")}
            className="text-[12px] font-semibold text-[#7E22CE] hover:underline"
          >
            View All Orders →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                <th className="py-2 pr-3">Order No.</th>
                <th className="py-2 pr-3">Supplier</th>
                <th className="py-2 pr-3">Product(s)</th>
                <th className="py-2 pr-3">Quantity</th>
                <th className="py-2 pr-3">Order Value</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF9]">
              {data.purchaseOrders.slice(0, 5).map((po) => (
                <tr key={po.id}>
                  <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{po.po_number}</td>
                  <td className="py-2.5 pr-3">{po.manufacturer_name}</td>
                  <td className="py-2.5 pr-3">{po.product_name}</td>
                  <td className="py-2.5 pr-3">{po.quantity.toLocaleString("en-IN")}</td>
                  <td className="py-2.5 pr-3">₹{Number(po.order_value || 0).toLocaleString("en-IN")}</td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

