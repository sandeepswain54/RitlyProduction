"use client";

import React, { useMemo, useState } from "react";
import { Download, Eye, Plus, Printer, Search, Truck, X } from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import type { SupplyChainState } from "@/hooks/useSupplyChainData";

interface GovtProcurementModuleProps {
  org: OrganizationRecord;
  data: SupplyChainState;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export function GovtProcurementModule({
  org,
  data,
  runAction,
}: GovtProcurementModuleProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedPoId, setSelectedPoId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [busy, setBusy] = useState(false);

  // Create PO Form
  const [mfgId, setMfgId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [quantity, setQuantity] = useState("20000");
  const [unitPrice, setUnitPrice] = useState("20");

  const manufacturers = useMemo(
    () => data.partners.filter((p) => p.org_type === "Company / Manufacturer"),
    [data.partners]
  );
  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const filteredOrders = useMemo(() => {
    return data.purchaseOrders.filter((po) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        po.po_number.toLowerCase().includes(q) ||
        po.manufacturer_name.toLowerCase().includes(q) ||
        po.product_name.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || po.status === statusFilter;
      const matchSupplier =
        supplierFilter === "all" || po.manufacturer_name === supplierFilter;
      return matchSearch && matchStatus && matchSupplier;
    });
  }, [data.purchaseOrders, search, statusFilter, supplierFilter]);

  const selectedPo =
    data.purchaseOrders.find((p) => p.id === selectedPoId) ||
    filteredOrders[0] ||
    null;

  const totalValue = data.purchaseOrders.reduce(
    (s, p) => s + Number(p.order_value || 0),
    0
  );
  const pendingCount = data.purchaseOrders.filter((p) =>
    ["New", "In Progress"].includes(p.status)
  ).length;
  const inTransitCount = data.purchaseOrders.filter(
    (p) => p.status === "In Transit"
  ).length;
  const deliveredCount = data.purchaseOrders.filter((p) =>
    ["Delivered", "Completed"].includes(p.status)
  ).length;
  const fulfilmentRate =
    data.purchaseOrders.length > 0
      ? ((deliveredCount / data.purchaseOrders.length) * 100).toFixed(1)
      : "100.0";

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    const mfg = manufacturers.find((m) => m.id === mfgId) || manufacturers[0];
    const wh = warehouses.find((w) => w.id === warehouseId) || warehouses[0];
    const qtyNum = Number(quantity);
    const priceNum = Number(unitPrice);

    setBusy(true);
    try {
      await runAction("create_po", {
        buyer_name: org.org_name,
        buyer_type: org.org_type,
        manufacturer_org_id: mfg?.id || null,
        manufacturer_name: mfg?.org_name || "Verified Manufacturer",
        warehouse_org_id: wh?.id || null,
        warehouse_name: wh?.org_name || "Central Warehouse",
        product_name: productName,
        quantity: qtyNum,
        order_value: qtyNum * priceNum,
      });
      setShowCreateModal(false);
    } finally {
      setBusy(false);
    }
  };

  const downloadPO = (po: SupplyChainState["purchaseOrders"][number]) => {
    const txt = [
      `GOVERNMENT PURCHASE ORDER`,
      `PO Number: ${po.po_number}`,
      `Buyer: ${po.buyer_name}`,
      `Supplier: ${po.manufacturer_name}`,
      `Destination Warehouse: ${po.warehouse_name}`,
      `Product: ${po.product_name}`,
      `Quantity: ${po.quantity}`,
      `Order Value: ₹${po.order_value}`,
      `Status: ${po.status}`,
    ].join("\n");
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${po.po_number}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#1E1633]">
          Procurement & Purchase Orders
        </h2>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> Create Purchase Order
        </button>
      </div>

      {/* 5 KPI Cards + Fulfilment Ring */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Total Orders</p>
          <p className="mt-1 text-[22px] font-extrabold">{data.purchaseOrders.length}</p>
        </div>
        <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Order Value</p>
          <p className="mt-1 text-[19px] font-extrabold">₹{totalValue.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Pending Orders</p>
          <p className="mt-1 text-[22px] font-extrabold">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
          <p className="text-[11.5px] text-[#5E5272]">In Transit</p>
          <p className="mt-1 text-[22px] font-extrabold">{inTransitCount}</p>
        </div>
        <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
          <p className="text-[11.5px] text-[#5E5272]">Delivered</p>
          <p className="mt-1 text-[22px] font-extrabold">{deliveredCount}</p>
        </div>
        <div className="flex items-center justify-center rounded-2xl border border-[#EFE9F5] bg-white p-3">
          <div className="text-center">
            <p className="text-[18px] font-extrabold text-[#16A34A]">{fulfilmentRate}%</p>
            <p className="text-[10.5px] text-[#6E6182]">Fulfilment Rate</p>
          </div>
        </div>
      </div>

      {/* Purchase Orders Table + Right Order Details Panel */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div
          className={`rounded-2xl border border-[#EFE9F5] bg-white p-5 ${
            selectedPo ? "xl:col-span-8" : "xl:col-span-12"
          }`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              {["all", "New", "In Progress", "In Transit", "Delivered"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3 py-1 ${
                    statusFilter === st ? "bg-[#7E22CE] text-white" : "bg-[#F4EEF9] text-[#4C3E61]"
                  }`}
                >
                  {st === "all" ? `All Orders (${data.purchaseOrders.length})` : st}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="h-9 rounded-xl border border-[#E2D6EE] px-2.5 text-[12px]"
              >
                <option value="all">All Suppliers</option>
                {manufacturers.map((m) => (
                  <option key={m.id} value={m.org_name}>{m.org_name}</option>
                ))}
              </select>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search PO No..."
                  className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-2">PO No.</th>
                  <th className="py-2 pr-2">Supplier / Manufacturer</th>
                  <th className="py-2 pr-2">Product</th>
                  <th className="py-2 pr-2">Quantity</th>
                  <th className="py-2 pr-2">Value</th>
                  <th className="py-2 pr-2">Status</th>
                  <th className="py-2 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredOrders.map((po) => (
                  <tr
                    key={po.id}
                    onClick={() => setSelectedPoId(po.id)}
                    className={`cursor-pointer ${
                      selectedPo?.id === po.id ? "bg-[#FAF5FF]" : "hover:bg-[#FCF9FE]"
                    }`}
                  >
                    <td className="py-2.5 pr-2 font-bold text-[#5A155D]">{po.po_number}</td>
                    <td className="py-2.5 pr-2">{po.manufacturer_name}</td>
                    <td className="py-2.5 pr-2">{po.product_name}</td>
                    <td className="py-2.5 pr-2">{po.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-2">₹{Number(po.order_value || 0).toLocaleString("en-IN")}</td>
                    <td className="py-2.5 pr-2 font-semibold text-[#7E22CE]">{po.status}</td>
                    <td className="py-2.5 text-right">
                      <Eye className="inline h-4 w-4 text-[#5E5272]" />
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#7C718D]">
                      No purchase orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Order Details Drawer */}
        {selectedPo && (
          <aside className="rounded-2xl border border-[#EFE9F5] bg-white p-5 xl:col-span-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <div>
                <h3 className="text-[15px] font-bold text-[#1E1633]">Order Details</h3>
                <p className="text-[12px] font-bold text-[#5A155D]">{selectedPo.po_number}</p>
              </div>
              <span className="rounded-full bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                {selectedPo.status}
              </span>
            </div>

            <dl className="space-y-2 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-[#6E6182]">Supplier</dt><dd className="font-semibold">{selectedPo.manufacturer_name}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Delivery To</dt><dd className="font-semibold">{selectedPo.warehouse_name}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Product</dt><dd className="font-semibold">{selectedPo.product_name}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Quantity</dt><dd className="font-semibold">{selectedPo.quantity.toLocaleString("en-IN")} pkts</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Order Value</dt><dd className="font-bold text-[#5A155D]">₹{Number(selectedPo.order_value || 0).toLocaleString("en-IN")}</dd></div>
            </dl>

            <div className="border-t border-[#EFE7F5] pt-3">
              <p className="mb-2 text-[12.5px] font-bold text-[#1E1633]">Order Tracking</p>
              <div className="space-y-2 text-[12px]">
                {[
                  { label: "Order Created", done: true },
                  { label: "Accepted / Processing", done: selectedPo.status !== "New" },
                  { label: "In Transit", done: ["In Transit", "Delivered", "Completed"].includes(selectedPo.status) },
                  { label: "Delivered to Warehouse", done: ["Delivered", "Completed"].includes(selectedPo.status) },
                ].map((step) => (
                  <div key={step.label} className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${step.done ? "bg-[#16A34A]" : "bg-[#E2D6EE]"}`} />
                    <span className={step.done ? "font-semibold text-[#1E1633]" : "text-[#8A7D9E]"}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => downloadPO(selectedPo)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DFD2EC] py-2 text-[12px] font-semibold text-[#3C2B54]"
              >
                <Download className="h-3.5 w-3.5" /> Download PO
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#7E22CE] py-2 text-[12px] font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* CREATE PO MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleCreatePO} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="flex items-center gap-2 text-[17px] font-extrabold text-[#25153A]">
                <Truck className="h-5 w-5 text-[#7E22CE]" /> Create Purchase Order
              </h3>
              <button type="button" onClick={() => setShowCreateModal(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Supplier / Manufacturer</label>
                <select value={mfgId} onChange={(e) => setMfgId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option value="">Default Verified Manufacturer</option>
                  {manufacturers.map((m) => (
                    <option key={m.id} value={m.id}>{m.org_name} ({m.district})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Destination Warehouse</label>
                <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option value="">Central Warehouse</option>
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.org_name} ({w.district})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Product</label>
                <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option>Sanitary Pads</option>
                  <option>Reusable Cloth Pads</option>
                  <option>Menstrual Cups</option>
                  <option>Others</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Quantity (Packets)</label>
                <input type="number" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Unit Price (₹)</label>
                <input type="number" required value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCreateModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Creating..." : "Submit Purchase Order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

