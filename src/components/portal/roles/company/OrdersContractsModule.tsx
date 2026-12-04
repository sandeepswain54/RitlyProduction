"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Plus,
  Search,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";

interface OrdersContractsModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
  uploadFile: (file: File, bucket: string) => Promise<string>;
}

export function OrdersContractsModule({
  data,
  runAction,
  uploadFile,
}: OrdersContractsModuleProps) {
  const [subTab, setSubTab] = useState<"orders" | "contracts">("orders");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busy, setBusy] = useState(false);

  // Internal Order Modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [oBuyerName, setOBuyerName] = useState("Dept. of Health, Odisha");
  const [oBuyerType, setOBuyerType] = useState("Government");
  const [oProduct, setOProduct] = useState("Sanitary Pads");
  const [oQty, setOQty] = useState("10000");
  const [oUnitPrice, setOUnitPrice] = useState("20");
  const [oContractId, setOContractId] = useState("");

  // Contract Modal
  const [showContractModal, setShowContractModal] = useState(false);
  const [cBuyer, setCBuyer] = useState("Govt. of Odisha (Annual Supply)");
  const [cBuyerType, setCBuyerType] = useState("Government");
  const [cStart, setCStart] = useState("2026-04-01");
  const [cEnd, setCEnd] = useState("2027-03-31");
  const [cProducts, setCProducts] = useState("Sanitary Pads, Reusable Cloth Pads");
  const [cQty, setCQty] = useState("100000");
  const [cPrice, setCPrice] = useState("20");
  const [cDocUrl, setCDocUrl] = useState("");

  // Create Batch from PO Modal
  const [batchForPo, setBatchForPo] = useState<CompanyPortalData["orders"][number] | null>(null);
  const [poBatchNo, setPoBatchNo] = useState("");
  const [poMfgDate, setPoMfgDate] = useState(new Date().toISOString().slice(0, 10));
  const [poExpDate, setPoExpDate] = useState("2028-12-31");
  const [poBatchQty, setPoBatchQty] = useState("");
  const [poUnitLoc, setPoUnitLoc] = useState("Main Plant");
  const [poBatchMsg, setPoBatchMsg] = useState("");

  const totalOrderValue = data.orders.reduce((s, o) => s + Number(o.order_value || 0), 0);
  const completedOrders = data.orders.filter((o) => ["Completed", "Delivered"].includes(o.status)).length;
  const inProgressOrders = data.orders.filter((o) => ["In Progress", "In Production", "In Transit"].includes(o.status)).length;
  const pendingOrders = data.orders.filter((o) => ["New", "Pending"].includes(o.status)).length;

  const filteredOrders = useMemo(() => {
    return data.orders.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        o.po_number.toLowerCase().includes(q) ||
        o.buyer_name.toLowerCase().includes(q) ||
        o.product_name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [data.orders, search, statusFilter]);

  const handleDownloadCsv = () => {
    const headers = ["Order No", "Buyer", "Product", "Quantity", "Value", "Fulfillment %", "Status"];
    const rows = filteredOrders.map((o) => [
      o.po_number,
      `"${o.buyer_name}"`,
      `"${o.product_name}"`,
      o.quantity,
      o.order_value,
      o.fulfillment_pct,
      o.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "company-orders-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("create_internal_order", {
        buyer_name: oBuyerName,
        buyer_type: oBuyerType,
        product_name: oProduct,
        quantity: Number(oQty),
        unit_price: Number(oUnitPrice),
        contract_id: oContractId || null,
      });
      setShowOrderModal(false);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("create_contract", {
        buyer_name: cBuyer,
        buyer_type: cBuyerType,
        start_date: cStart,
        end_date: cEnd,
        products_covered: cProducts,
        agreed_quantity: Number(cQty),
        unit_price: Number(cPrice),
        document_url: cDocUrl,
      });
      setShowContractModal(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("orders")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "orders"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            <ClipboardList className="h-4 w-4" /> Orders
          </button>
          <button
            type="button"
            onClick={() => setSubTab("contracts")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
              subTab === "contracts"
                ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
            }`}
          >
            <FileText className="h-4 w-4" /> Contracts
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowOrderModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <Plus className="h-4 w-4 text-[#7E22CE]" /> Create Order (Internal)
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <Download className="h-4 w-4 text-[#7E22CE]" /> Download Report
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Total Orders</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">{data.orders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Order Value</p>
          <p className="mt-1 text-[20px] font-extrabold text-[#1A132B]">
            ₹{totalOrderValue.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Completed Orders</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">{completedOrders}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">In Progress</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">{inProgressOrders}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] font-medium text-[#5E5272]">Pending Action</p>
          <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">{pendingOrders}</p>
        </div>
      </div>

      {poBatchMsg && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-[12.5px] font-semibold text-[#15803D]">
          {poBatchMsg}
        </div>
      )}

      {/* ORDERS TABLE */}
      {subTab === "orders" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-[11.5px] font-semibold">
              {["all", "New", "In Progress", "In Transit", "Delivered", "Cancelled"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === st ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {st === "all" ? `All Orders (${data.orders.length})` : st}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Order No., Buyer..."
                className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2.5 pr-3">Order No.</th>
                  <th className="py-2.5 pr-3">Buyer / Organization</th>
                  <th className="py-2.5 pr-3">Products</th>
                  <th className="py-2.5 pr-3">Quantity</th>
                  <th className="py-2.5 pr-3">Order Value</th>
                  <th className="py-2.5 pr-3">Fulfillment</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-3 font-bold text-[#5A155D]">{o.po_number}</td>
                    <td className="py-3 pr-3">
                      <span className="font-semibold">{o.buyer_name}</span>{" "}
                      <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-semibold text-[#7E22CE]">
                        {o.buyer_type}
                      </span>
                    </td>
                    <td className="py-3 pr-3">{o.product_name}</td>
                    <td className="py-3 pr-3">{o.quantity.toLocaleString("en-IN")} pkts</td>
                    <td className="py-3 pr-3">₹{Number(o.order_value || 0).toLocaleString("en-IN")}</td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-[#EFE7F5]">
                          <div
                            className="h-full bg-[#16A34A]"
                            style={{ width: `${o.fulfillment_pct || 0}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold">{o.fulfillment_pct || 0}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#7E22CE]">{o.status}</td>
                    <td className="py-3 text-right space-x-1">
                      {o.status === "New" && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              runAction("update_order_status", { id: o.id, status: "In Progress" })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAction("update_order_status", { id: o.id, status: "Cancelled" })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]"
                          >
                            <XCircle className="h-3 w-3" /> Reject
                          </button>
                        </>
                      )}
                      {(o.status === "New" || o.status === "In Progress") && (
                        <button
                          type="button"
                          onClick={() => {
                            setBatchForPo(o);
                            setPoBatchNo(
                              `B-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`
                            );
                            setPoBatchQty(String(o.quantity));
                            setPoBatchMsg("");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F3E8FF] px-2.5 py-1 text-[11px] font-bold text-[#7E22CE] hover:bg-[#E9D5FF]"
                        >
                          <Plus className="h-3 w-3" /> Create Batch
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[#7C718D]">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUPPLY CONTRACTS */}
      {subTab === "contracts" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">
              Supply Contracts ({data.contracts.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowContractModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Create Contract
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2.5 pr-3">Contract No.</th>
                  <th className="py-2.5 pr-3">Buyer / Organization</th>
                  <th className="py-2.5 pr-3">Period</th>
                  <th className="py-2.5 pr-3">Products Covered</th>
                  <th className="py-2.5 pr-3">Contract Value</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Document</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.contracts.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-3 font-bold text-[#5A155D]">{c.contract_number}</td>
                    <td className="py-3 pr-3">{c.buyer_name}</td>
                    <td className="py-3 pr-3">{c.start_date} → {c.end_date}</td>
                    <td className="py-3 pr-3">{c.products_covered}</td>
                    <td className="py-3 pr-3">₹{Number(c.total_value).toLocaleString("en-IN")}</td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {c.document_url ? (
                        <a href={c.document_url} target="_blank" rel="noreferrer" className="text-[12px] font-semibold text-[#7E22CE] hover:underline">
                          Download ↗
                        </a>
                      ) : (
                        <span className="text-[#8A7D9E]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {data.contracts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                      No supply contracts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE INTERNAL ORDER MODAL */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateOrder} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Create Internal Order</h3>
              <button type="button" onClick={() => setShowOrderModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={oBuyerName} onChange={(e) => setOBuyerName(e.target.value)} placeholder="Buyer Name" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={oBuyerType} onChange={(e) => setOBuyerType(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option>Government</option>
                <option>NGO</option>
                <option>Institution / School</option>
                <option>Healthcare Provider</option>
              </select>
              <input required value={oProduct} onChange={(e) => setOProduct(e.target.value)} placeholder="Product" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="number" value={oQty} onChange={(e) => setOQty(e.target.value)} placeholder="Quantity" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="number" value={oUnitPrice} onChange={(e) => setOUnitPrice(e.target.value)} placeholder="Unit Price (₹)" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={oContractId} onChange={(e) => setOContractId(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option value="">Independent Order (No Contract)</option>
                {data.contracts.map((c) => (
                  <option key={c.id} value={c.id}>{c.contract_number}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowOrderModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Create Order</button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE CONTRACT MODAL */}
      {showContractModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreateContract} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">Create Supply Contract</h3>
              <button type="button" onClick={() => setShowContractModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={cBuyer} onChange={(e) => setCBuyer(e.target.value)} placeholder="Buyer Name" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={cBuyerType} onChange={(e) => setCBuyerType(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                <option>Government</option>
                <option>NGO</option>
                <option>Institution</option>
              </select>
              <input type="date" value={cStart} onChange={(e) => setCStart(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input type="date" value={cEnd} onChange={(e) => setCEnd(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required value={cProducts} onChange={(e) => setCProducts(e.target.value)} placeholder="Products Covered" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px] sm:col-span-2" />
              <input required type="number" value={cQty} onChange={(e) => setCQty(e.target.value)} placeholder="Agreed Quantity" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="number" value={cPrice} onChange={(e) => setCPrice(e.target.value)} placeholder="Unit Price (₹)" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
                  <Upload className="h-4 w-4" />
                  <span>{cDocUrl ? "Contract PDF Uploaded ✓" : "Upload Signed Contract"}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f, "contract-documents");
                        setCDocUrl(url);
                      }
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowContractModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white">Save Contract</button>
            </div>
          </form>
        </div>
      )}
      {batchForPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await runAction("register_batch", {
                  batch_no: poBatchNo.trim(),
                  product_name: batchForPo.product_name,
                  quantity: Number(poBatchQty),
                  mfg_date: poMfgDate,
                  expiry_date: poExpDate,
                  unit_location: poUnitLoc,
                  po_number: batchForPo.po_number,
                  quality_status: "Under Testing",
                  remarks: `Created for ${batchForPo.po_number} (${batchForPo.buyer_name})`,
                });
                if (batchForPo.status === "New") {
                  await runAction("update_order_status", {
                    id: batchForPo.id,
                    status: "In Progress",
                  });
                }
                setPoBatchMsg(
                  `Batch ${poBatchNo.trim()} created for ${batchForPo.po_number} and sent to Mobile QC Inspector!`
                );
                setBatchForPo(null);
              } finally {
                setBusy(false);
              }
            }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[16px] font-extrabold text-[#1E1633]">
                Create Batch for {batchForPo.po_number}
              </h3>
              <button type="button" onClick={() => setBatchForPo(null)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>
            <p className="text-[12px] text-[#6E6182]">
              Product: <strong>{batchForPo.product_name}</strong> • Buyer: {batchForPo.buyer_name}
            </p>
            <input
              required
              value={poBatchNo}
              onChange={(e) => setPoBatchNo(e.target.value)}
              placeholder="Batch Number"
              className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[13px]"
            />
            <input
              required
              type="number"
              value={poBatchQty}
              onChange={(e) => setPoBatchQty(e.target.value)}
              placeholder="Batch Quantity (Packets)"
              className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[13px]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                type="date"
                value={poMfgDate}
                onChange={(e) => setPoMfgDate(e.target.value)}
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
              <input
                required
                type="date"
                value={poExpDate}
                onChange={(e) => setPoExpDate(e.target.value)}
                className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
              />
            </div>
            <input
              value={poUnitLoc}
              onChange={(e) => setPoUnitLoc(e.target.value)}
              placeholder="Manufacturing Unit"
              className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[13px]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBatchForPo(null)}
                className="rounded-xl border border-[#E2D6EE] px-4 py-2 text-[12.5px] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[12.5px] font-semibold text-white"
              >
                {busy ? "Creating..." : "Create Batch & Notify QC"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

