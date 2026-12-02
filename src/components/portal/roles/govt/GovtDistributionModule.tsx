"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, MapPin, Search, Truck } from "lucide-react";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";

interface GovtDistributionModuleProps {
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtDistributionModule({
  data,
  runAction,
}: GovtDistributionModuleProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const institutionsCovered = useMemo(
    () =>
      data.partners.filter((p) =>
        ["Educational Institution", "NGO", "Healthcare Organization"].includes(p.org_type)
      ).length,
    [data.partners]
  );

  const filteredShipments = useMemo(() => {
    return data.shipments.filter((s) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.shipment_no.toLowerCase().includes(q) ||
        s.reference_no.toLowerCase().includes(q) ||
        s.destination_name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || s.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [data.shipments, search, statusFilter]);

  const activeShipment =
    data.shipments.find((s) => s.id === selectedId) || filteredShipments[0] || null;

  const delivered = data.shipments.filter((s) => s.status === "Delivered").length;
  const inTransit = data.shipments.filter((s) =>
    ["Dispatched", "Picked Up", "In Transit"].includes(s.status)
  ).length;
  const pending = data.supplyRequests.filter((r) => r.status === "Pending").length;

  const handleMarkDelivered = async (id: string, dest: string) => {
    setBusy(true);
    try {
      await runAction("update_shipment_status", {
        id,
        status: "Delivered",
        pod_note: `Verified by Govt Official at ${dest}`,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Shipments</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.shipments.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">In Transit</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1D4ED8]">{inTransit}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Pending Dispatch</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#D97706]">{pending}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Delivered</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{delivered}</p>
        </div>
        <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Institutions Covered</p>
          <p className="mt-1 text-[22px] font-extrabold">{institutionsCovered}</p>
        </div>
      </div>

      {/* Shipments Table + Right Delivery Route & Tracking */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {["all", "Dispatched", "In Transit", "Delivered"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === st ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {st === "all" ? `All Shipments (${data.shipments.length})` : st}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Shipment / Order..."
                className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">Shipment</th>
                  <th className="py-2 pr-2">Destination</th>
                  <th className="py-2 pr-2">Product & Qty</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredShipments.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`cursor-pointer ${
                      activeShipment?.id === s.id ? "bg-[#FAF5FF]" : "hover:bg-[#FCF9FE]"
                    }`}
                  >
                    <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{s.shipment_no}</td>
                    <td className="py-2.5 pr-2">{s.destination_name}</td>
                    <td className="py-2.5 pr-2">{s.product_name} ({s.quantity.toLocaleString("en-IN")})</td>
                    <td className="py-2.5 pr-2 font-semibold text-[#1D4ED8]">{s.status}</td>
                    <td className="py-2.5 text-right">
                      {s.status !== "Delivered" ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMarkDelivered(s.id, s.destination_name);
                          }}
                          className="rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                        >
                          Confirm Delivery
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#16A34A]">✓ Delivered</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredShipments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#7C718D]">
                      No shipments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Delivery Route & Tracking */}
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5 space-y-4">
          <h3 className="flex items-center gap-1.5 text-[15px] font-bold text-[#1E1633]">
            <MapPin className="h-4 w-4 text-[#7E22CE]" /> Delivery Route & Tracking
          </h3>

          <OpenStreetMapView
            heightClass="h-48"
            markers={
              activeShipment
                ? [
                    { id: "o", label: `From: ${activeShipment.origin_name}`, lat: activeShipment.origin_lat, lng: activeShipment.origin_lng, color: "#7E22CE" },
                    { id: "d", label: `To: ${activeShipment.destination_name}`, lat: activeShipment.dest_lat, lng: activeShipment.dest_lng, color: "#16A34A" },
                  ]
                : []
            }
            routes={
              activeShipment
                ? [{ from: [activeShipment.origin_lat, activeShipment.origin_lng], to: [activeShipment.dest_lat, activeShipment.dest_lng] }]
                : []
            }
          />

          {activeShipment && (
            <div className="rounded-xl bg-[#FAF8FC] p-3.5 text-[12px] space-y-1.5">
              <div className="flex justify-between font-bold text-[#1E1633]">
                <span>{activeShipment.shipment_no} ({activeShipment.reference_no})</span>
                <span className="text-[#7E22CE]">{activeShipment.status}</span>
              </div>
              <p className="text-[#5E5272]">
                <Truck className="mr-1 inline h-3.5 w-3.5" />
                {activeShipment.logistics_name} • {activeShipment.vehicle_no} ({activeShipment.driver_name})
              </p>
              <p className="text-[#16A34A] font-medium">
                <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                {activeShipment.pod_note || "Awaiting delivery confirmation"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

