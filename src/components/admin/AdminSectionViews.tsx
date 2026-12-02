"use client";

import React from "react";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

export function AdminSectionView({ sectionId }: { sectionId: string }) {
  const { data } = useSupplyChainData();

  const totalProductsProduced = data.batches.reduce((s, b) => s + b.quantity, 0);
  const totalWarehouseStock = data.warehouseStock.reduce(
    (s, w) => s + w.available_qty,
    0
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] px-6 py-5">
        <h2 className="text-[20px] font-extrabold text-[#25153A] capitalize">
          {sectionId.replace(/-/g, " ")} — Live Platform Telemetry
        </h2>
        <p className="text-[13px] text-[#4C3E61]">
          Real-time data synced across all 7 organization roles in Supabase.
        </p>
      </div>

      {/* Live Supply Chain KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <p className="text-[12px] font-medium text-[#6E6182]">Approved Orgs</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1E1633]">
            {data.partners.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <p className="text-[12px] font-medium text-[#6E6182]">Manufacturer Output</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1E1633]">
            {totalProductsProduced.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <p className="text-[12px] font-medium text-[#6E6182]">Warehouse Stock</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1E1633]">
            {totalWarehouseStock.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
          <p className="text-[12px] font-medium text-[#6E6182]">Active Shipments</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1E1633]">
            {data.shipments.length}
          </p>
        </div>
      </div>

      {/* Live Map & Purchase Orders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Live Network Map (OpenStreetMap)
          </h3>
          <OpenStreetMapView
            markers={data.shipments.flatMap((s) => [
              { id: `${s.id}-o`, label: s.origin_name, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
              { id: `${s.id}-d`, label: s.destination_name, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
            ])}
            routes={data.shipments.map((s) => ({
              from: [s.origin_lat, s.origin_lng],
              to: [s.dest_lat, s.dest_lng],
            }))}
          />
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-6">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Live Purchase Orders & Supply Requests
          </h3>
          <div className="space-y-2 text-[12.5px]">
            {data.purchaseOrders.slice(0, 4).map((po) => (
              <div key={po.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-2.5">
                <span><strong>{po.po_number}</strong>: {po.buyer_name} → {po.manufacturer_name}</span>
                <span className="font-semibold text-[#7E22CE]">{po.status}</span>
              </div>
            ))}
            {data.supplyRequests.slice(0, 4).map((req) => (
              <div key={req.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-2.5">
                <span><strong>{req.request_no}</strong>: {req.requester_name} ({req.quantity})</span>
                <span className="font-semibold text-[#16A34A]">{req.status}</span>
              </div>
            ))}
            {data.purchaseOrders.length === 0 && data.supplyRequests.length === 0 && (
              <p className="py-6 text-center text-[#7C718D]">
                No live supply chain orders yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Gemini AI Analytics for Super Admin */}
      <GeminiInsightsCard
        role="Super Admin"
        metricsSummary={{
          approvedOrgs: data.partners.length,
          totalProductsProduced,
          totalWarehouseStock,
          purchaseOrders: data.purchaseOrders.length,
          supplyRequests: data.supplyRequests.length,
          shipments: data.shipments.length,
          grievances: data.grievances.length,
        }}
      />
    </div>
  );
}
