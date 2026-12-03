"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, QrCode, ShieldCheck, X } from "lucide-react";
import type { ExtendedBatchRecord } from "@/types/companyPortal";

export interface BatchJourneyEventRow {
  id: string;
  batch_no: string;
  event_type: string;
  org_name: string;
  org_type: string;
  actor_name: string;
  actor_role: string;
  location: string;
  district: string;
  quantity: number;
  discrepancy_qty: number;
  reference_code: string;
  notes: string;
  created_at: string;
}

export function BatchQrTraceabilityModal({
  batch,
  onClose,
}: {
  batch: ExtendedBatchRecord | null;
  onClose: () => void;
}) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [events, setEvents] = useState<BatchJourneyEventRow[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  const token = batch?.qr_token || batch?.batch_no || "";
  const qrPayload =
    typeof window !== "undefined" && token
      ? `${window.location.origin}/verify/batch/${token}`
      : `/verify/batch/${token}`;

  useEffect(() => {
    if (!batch || !token) return;
    void QRCode.toDataURL(qrPayload, {
      width: 280,
      margin: 2,
      color: { dark: "#1E1633", light: "#FFFFFF" },
    }).then(setQrDataUrl);

    setLoadingEvents(true);
    fetch(`/api/traceability?batchNo=${encodeURIComponent(batch.batch_no)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.events) {
          setEvents(
            json.events.filter(
              (ev: BatchJourneyEventRow) => ev.batch_no === batch.batch_no
            )
          );
        }
      })
      .finally(() => setLoadingEvents(false));
  }, [batch, token, qrPayload]);

  if (!batch) return null;

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${batch.batch_no}-QR.png`;
    a.click();
  };

  const handlePrintLabel = () => {
    if (!qrDataUrl) return;
    const win = window.open("", "_blank", "width=460,height=560");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Batch Label - ${batch.batch_no}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #1E1633; }
            .label { border: 2px solid #5A155D; border-radius: 14px; padding: 18px; max-width: 340px; margin: auto; }
            .brand { font-size: 16px; font-weight: 800; color: #5A155D; margin-bottom: 4px; }
            .title { font-size: 14px; font-weight: 700; margin-bottom: 12px; }
            .qr { display: block; margin: 12px auto; width: 200px; height: 200px; }
            .meta { font-size: 12px; line-height: 1.6; border-top: 1px dashed #ccc; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="label">
            <div class="brand">RitlyProduction • Batch Traceability</div>
            <div class="title">${batch.product_name}</div>
            <img class="qr" src="${qrDataUrl}" />
            <div class="meta">
              <div><strong>Batch No:</strong> ${batch.batch_no}</div>
              <div><strong>Qty:</strong> ${batch.quantity.toLocaleString("en-IN")} packs</div>
              <div><strong>Mfg Date:</strong> ${batch.mfg_date}</div>
              <div><strong>Expiry Date:</strong> ${batch.expiry_date}</div>
              <div><strong>QC Status:</strong> ${batch.quality_status}</div>
            </div>
          </div>
          <script>window.onload = function() { window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#7E22CE]" />
            <h3 className="text-[17px] font-extrabold text-[#1E1633]">
              Batch QR & End-to-End Journey — {batch.batch_no}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6E6182] hover:bg-[#F4EEF9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {/* QR Code & Actions */}
          <div className="flex flex-col items-center rounded-2xl border border-[#EAE0F2] bg-[#FAF8FC] p-5 text-center">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR for ${batch.batch_no}`}
                className="h-48 w-48 rounded-xl border border-[#E5DAF0] bg-white p-2"
              />
            )}
            <span className="mt-3 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D]">
              QR Status: {batch.qr_status || "Active"}
            </span>
            <p className="mt-2 text-[12px] font-bold text-[#1E1633]">
              {batch.product_name}
            </p>
            <p className="text-[11px] text-[#6E6182]">
              Batch {batch.batch_no} • Exp: {batch.expiry_date}
            </p>

            <div className="mt-4 flex w-full gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7E22CE] px-3 py-2 text-[12px] font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Download QR
              </button>
              <button
                type="button"
                onClick={handlePrintLabel}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D8B4FE] bg-white px-3 py-2 text-[12px] font-semibold text-[#5A155D]"
              >
                <Printer className="h-3.5 w-3.5" /> Print Label
              </button>
            </div>
          </div>

          {/* Batch Journey Timeline */}
          <div className="rounded-2xl border border-[#EAE0F2] bg-white p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-[13.5px] font-extrabold text-[#1E1633]">
                Live Batch Journey ({events.length})
              </h4>
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
            </div>

            {loadingEvents ? (
              <p className="py-8 text-center text-[12px] text-[#7C718D]">
                Loading journey events...
              </p>
            ) : events.length === 0 ? (
              <div className="rounded-xl bg-[#FAF8FC] p-4 text-[12px] text-[#6E6182]">
                <p className="font-bold text-[#1E1633]">BATCH_CREATED (Baseline)</p>
                <p className="mt-1">
                  Produced: {batch.quantity.toLocaleString("en-IN")} • Avail:{" "}
                  {batch.available_qty.toLocaleString("en-IN")} • Dispatched:{" "}
                  {batch.dispatched_qty.toLocaleString("en-IN")}
                </p>
              </div>
            ) : (
              <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-[#F3E8FF] bg-[#FCF9FF] p-2.5 text-[12px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#5A155D]">
                        {ev.event_type}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#7C718D]">
                        {new Date(ev.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#1E1633]">
                      {ev.org_name} ({ev.actor_name})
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
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

