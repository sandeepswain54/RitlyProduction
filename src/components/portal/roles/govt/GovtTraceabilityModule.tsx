"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Factory,
  Filter,
  PackageCheck,
  QrCode,
  Search,
  ShieldAlert,
  Truck,
  Warehouse,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ExtendedBatchRecord } from "@/types/companyPortal";
import {
  BatchQrTraceabilityModal,
  type BatchJourneyEventRow,
} from "@/components/shared/BatchQrTraceabilityModal";

interface TraceBatchRow extends ExtendedBatchRecord {
  manufacturer_name?: string;
  manufacturer_district?: string;
  manufacturer_state?: string;
}

export function GovtTraceabilityModule() {
  const [batches, setBatches] = useState<TraceBatchRow[]>([]);
  const [events, setEvents] = useState<BatchJourneyEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState<TraceBatchRow | null>(null);
  const [qrModalBatch, setQrModalBatch] = useState<TraceBatchRow | null>(null);

  // Filters
  const [batchSearch, setBatchSearch] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [manufacturerFilter, setManufacturerFilter] = useState("");
  const [productFilter, setProductFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchTraceability = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (batchSearch.trim()) params.set("batchNo", batchSearch.trim());
      if (qrInput.trim()) {
        const cleanToken = qrInput.trim().split("/").pop() || qrInput.trim();
        params.set("qrToken", cleanToken);
      }
      if (manufacturerFilter.trim()) params.set("manufacturer", manufacturerFilter.trim());
      if (productFilter.trim()) params.set("product", productFilter.trim());
      if (districtFilter.trim()) params.set("district", districtFilter.trim());
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const res = await fetch(`/api/traceability?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setBatches(json.batches ?? []);
        setEvents(json.events ?? []);
        if (!selectedBatch && json.batches?.length > 0) {
          setSelectedBatch(json.batches[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [
    batchSearch,
    qrInput,
    manufacturerFilter,
    productFilter,
    districtFilter,
    fromDate,
    toDate,
    selectedBatch,
  ]);

  useEffect(() => {
    void fetchTraceability();
    const supabase = createClient();
    const ch = supabase
      .channel("govt-traceability-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "batch_journey_events" }, () =>
        void fetchTraceability()
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () =>
        void fetchTraceability()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [fetchTraceability]);

  const selectedEvents = useMemo(() => {
    if (!selectedBatch) return [];
    return events.filter((e) => e.batch_no === selectedBatch.batch_no);
  }, [events, selectedBatch]);

  const stageSummary = useMemo(() => {
    const byType = (t: string) => selectedEvents.filter((e) => e.event_type === t);
    const sumQty = (arr: BatchJourneyEventRow[]) =>
      arr.reduce((s, e) => s + Number(e.quantity || 0), 0);
    const sumDisc = (arr: BatchJourneyEventRow[]) =>
      arr.reduce((s, e) => s + Number(e.discrepancy_qty || 0), 0);

    return {
      produced: selectedBatch?.quantity ?? 0,
      qcApproved: byType("QUALITY_APPROVED").length > 0 || selectedBatch?.quality_status === "Approved",
      dispatched: sumQty(byType("DISPATCH_CREATED")) || selectedBatch?.dispatched_qty || 0,
      whReceived: sumQty(byType("WAREHOUSE_RECEIVED")),
      whDiscrepancy: sumDisc(byType("WAREHOUSE_RECEIVED")),
      allocated: sumQty(byType("STOCK_ALLOCATED")),
      delivered: sumQty(byType("SHIPMENT_DELIVERED")),
      instReceived:
        sumQty(byType("INSTITUTION_RECEIVED")) +
        sumQty(byType("NGO_RECEIVED")) +
        sumQty(byType("HEALTHCARE_VERIFIED")),
    };
  }, [selectedBatch, selectedEvents]);

  return (
    <div className="space-y-5">
      {/* Header & Search / Filters */}
      <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-extrabold text-[#1E1633]">
              End-to-End Product Batch Traceability
            </h2>
            <p className="text-[12.5px] text-[#6E6182]">
              Track every batch from manufacturing & QC to warehouse receipt, district allocation, logistics, and final institution receipt.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
            ● Live QR & Journey Sync
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
            <input
              value={batchSearch}
              onChange={(e) => setBatchSearch(e.target.value)}
              placeholder="Batch ID..."
              className="h-9 w-full rounded-xl border border-[#E2D6EE] pl-8 pr-3 text-[12px]"
            />
          </div>
          <div className="relative">
            <QrCode className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7E22CE]" />
            <input
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Scan / Paste QR Token..."
              className="h-9 w-full rounded-xl border border-[#E2D6EE] pl-8 pr-3 text-[12px]"
            />
          </div>
          <input
            value={manufacturerFilter}
            onChange={(e) => setManufacturerFilter(e.target.value)}
            placeholder="Manufacturer..."
            className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
          />
          <input
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            placeholder="Product..."
            className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
          />
          <input
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder="District..."
            className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
          />
          <div className="flex gap-1.5">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-9 w-full rounded-xl border border-[#E2D6EE] px-2 text-[11px]"
            />
            <button
              type="button"
              onClick={() => void fetchTraceability()}
              className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-3 text-[12px] font-semibold text-white"
            >
              <Filter className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Batch Directory + Full Journey Timeline */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-4 lg:col-span-5">
          <h3 className="mb-3 text-[14px] font-extrabold text-[#1E1633]">
            Registered Batches ({batches.length})
          </h3>
          {loading ? (
            <p className="py-8 text-center text-[12.5px] text-[#7C718D]">Loading batches...</p>
          ) : batches.length === 0 ? (
            <p className="py-8 text-center text-[12.5px] text-[#7C718D]">
              No batches match the selected filters.
            </p>
          ) : (
            <div className="max-h-[520px] space-y-2.5 overflow-y-auto pr-1">
              {batches.map((b) => {
                const active = selectedBatch?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBatch(b)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? "border-[#7E22CE] bg-[#FAF5FF]"
                        : "border-[#EFE7F5] bg-white hover:bg-[#FAF8FC]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#5A155D] text-[13px]">
                        {b.batch_no}
                      </span>
                      <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10.5px] font-bold text-[#7E22CE]">
                        {b.quality_status}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] font-semibold text-[#1E1633]">
                      {b.product_name} ({b.quantity.toLocaleString("en-IN")} packs)
                    </p>
                    <p className="text-[11px] text-[#6E6182]">
                      {b.manufacturer_name} • Mfg: {b.mfg_date} • Exp: {b.expiry_date}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-7">
          {!selectedBatch ? (
            <p className="py-12 text-center text-[13px] text-[#7C718D]">
              Select a batch on the left to inspect its complete end-to-end journey.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F3E8FF] pb-3">
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#1E1633]">
                    {selectedBatch.batch_no} — {selectedBatch.product_name}
                  </h3>
                  <p className="text-[12px] text-[#6E6182]">
                    Manufacturer: <strong>{selectedBatch.manufacturer_name}</strong> • Unit:{" "}
                    {selectedBatch.unit_location} • Exp: {selectedBatch.expiry_date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQrModalBatch(selectedBatch)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3E8FF] px-3 py-1.5 text-[12px] font-bold text-[#7E22CE]"
                >
                  <QrCode className="h-4 w-4" /> View Batch QR
                </button>
              </div>

              {/* Quantity Consistency Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl bg-[#FAF5FF] p-3">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6E6182]">
                    <Factory className="h-3.5 w-3.5 text-[#7E22CE]" /> Produced
                  </div>
                  <p className="mt-1 text-[16px] font-extrabold text-[#1E1633]">
                    {stageSummary.produced.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl bg-[#EFF6FF] p-3">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6E6182]">
                    <Truck className="h-3.5 w-3.5 text-[#1D4ED8]" /> Dispatched
                  </div>
                  <p className="mt-1 text-[16px] font-extrabold text-[#1E1633]">
                    {stageSummary.dispatched.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F0FDF4] p-3">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6E6182]">
                    <Warehouse className="h-3.5 w-3.5 text-[#15803D]" /> WH Received
                  </div>
                  <p className="mt-1 text-[16px] font-extrabold text-[#15803D]">
                    {stageSummary.whReceived.toLocaleString("en-IN")}
                  </p>
                  {stageSummary.whDiscrepancy > 0 && (
                    <p className="text-[10.5px] font-bold text-[#DC2626]">
                      -{stageSummary.whDiscrepancy} discrepancy
                    </p>
                  )}
                </div>
                <div className="rounded-xl bg-[#FFF7ED] p-3">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6E6182]">
                    <PackageCheck className="h-3.5 w-3.5 text-[#C2410C]" /> Final Receipt
                  </div>
                  <p className="mt-1 text-[16px] font-extrabold text-[#1E1633]">
                    {stageSummary.instReceived.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              {/* Event Timeline */}
              <h4 className="text-[13.5px] font-extrabold text-[#1E1633]">
                Batch Status Timeline ({selectedEvents.length} Events)
              </h4>
              {selectedEvents.length === 0 ? (
                <div className="rounded-xl border border-[#EFE7F5] bg-[#FAF8FC] p-4 text-[12px] text-[#6E6182]">
                  No QR scan events logged yet for this batch. Events appear here automatically as Company, Warehouse, Logistics, and Institutions scan the batch QR.
                </div>
              ) : (
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {selectedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#EFE7F5] p-3 text-[12px]"
                    >
                      <div className="flex items-start gap-2.5">
                        {ev.discrepancy_qty > 0 || ev.event_type === "QUALITY_REJECTED" ? (
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                        ) : (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                        )}
                        <div>
                          <p className="font-extrabold text-[#5A155D]">{ev.event_type}</p>
                          <p className="text-[#1E1633]">
                            {ev.org_name} ({ev.actor_name} • {ev.actor_role})
                          </p>
                          <p className="text-[11px] text-[#6E6182]">
                            Qty: <strong>{ev.quantity.toLocaleString("en-IN")}</strong>
                            {ev.discrepancy_qty > 0 && (
                              <span className="text-[#DC2626]">
                                {" "}
                                • Discrepancy: {ev.discrepancy_qty}
                              </span>
                            )}
                            {ev.location ? ` • ${ev.location}` : ""}
                            {ev.district ? ` (${ev.district})` : ""}
                          </p>
                          {ev.notes && <p className="text-[11px] text-[#7C718D]">{ev.notes}</p>}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10.5px] font-semibold text-[#7C718D]">
                        {new Date(ev.created_at).toLocaleString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <BatchQrTraceabilityModal
        batch={qrModalBatch}
        onClose={() => setQrModalBatch(null)}
      />
    </div>
  );
}

