"use client";

import React, { useMemo, useState } from "react";
import {
  Archive,
  Box,
  Edit3,
  Eye,
  History,
  Plus,
  QrCode,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import type { ExtendedBatchRecord, ExtendedProductRecord } from "@/types/companyPortal";
import { BatchQrTraceabilityModal } from "@/components/shared/BatchQrTraceabilityModal";

interface ProductionBatchesModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
  uploadFile: (file: File, bucket: string) => Promise<string>;
}

export function ProductionBatchesModule({
  data,
  runAction,
  uploadFile,
}: ProductionBatchesModuleProps) {
  const [subTab, setSubTab] = useState<"products" | "batches" | "history">("products");
  const [search, setSearch] = useState("");
  const [selectedProductFilter, setSelectedProductFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Add/Edit Product Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ExtendedProductRecord | null>(null);
  const [pName, setPName] = useState("");
  const [pSku, setPSku] = useState("");
  const [pCategory, setPCategory] = useState("Sanitary Pads");
  const [pType, setPType] = useState("Disposable");
  const [pBrand, setPBrand] = useState("Ritly Care");
  const [pPackSize, setPPackSize] = useState("6");
  const [pUnit, setPUnit] = useState("Packet");
  const [pMaterial, setPMaterial] = useState("Organic Cotton");
  const [pDimensions, setPDimensions] = useState("240mm Regular");
  const [pAbsorbency, setPAbsorbency] = useState("High (Up to 8 hrs)");
  const [pDesc, setPDesc] = useState("");
  const [pImageUrl, setPImageUrl] = useState("");

  // Register/Edit Batch Modal
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<ExtendedBatchRecord | null>(null);
  const [bProductId, setBProductId] = useState("");
  const [bNo, setBNo] = useState("");
  const [bMfg, setBMfg] = useState("2026-12-01");
  const [bExp, setBExp] = useState("2028-11-30");
  const [bQty, setBQty] = useState("25000");
  const [bUnitLoc, setBUnitLoc] = useState("Odisha Unit 01");
  const [bRemarks, setBRemarks] = useState("");
  const [bDocUrl, setBDocUrl] = useState("");

  // Batch View Modal
  const [viewingBatch, setViewingBatch] = useState<ExtendedBatchRecord | null>(null);
  const [qrBatch, setQrBatch] = useState<ExtendedBatchRecord | null>(null);

  const [nowTs] = useState(() => Date.now());

  const computeExpiryBadge = (b: ExtendedBatchRecord) => {
    const days = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
    if (days < 0) return { label: "Expired", cls: "bg-[#FEE2E2] text-[#B91C1C]" };
    if (days <= 60) return { label: `Near Expiry (${days}d)`, cls: "bg-[#FEF3C7] text-[#B45309]" };
    if (b.dispatched_qty > 0 && b.available_qty > 0) {
      return { label: "Partially Dispatched", cls: "bg-[#DBEAFE] text-[#1D4ED8]" };
    }
    if (b.available_qty === 0) {
      return { label: "Fully Dispatched", cls: "bg-[#F3E8FF] text-[#7E22CE]" };
    }
    return { label: b.status || "Active", cls: "bg-[#DCFCE7] text-[#15803D]" };
  };

  const nearExpiryCount = useMemo(
    () =>
      data.batches.filter((b) => {
        const d = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
        return d >= 0 && d <= 60 && b.available_qty > 0;
      }).length,
    [data.batches, nowTs]
  );

  const filteredBatches = useMemo(() => {
    return data.batches.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        b.batch_no.toLowerCase().includes(q) ||
        b.product_name.toLowerCase().includes(q);
      const matchProd =
        selectedProductFilter === "all" || b.product_name === selectedProductFilter;
      const days = Math.ceil((new Date(b.expiry_date).getTime() - nowTs) / 86400000);
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && days > 60 && b.available_qty > 0) ||
        (statusFilter === "near_expiry" && days >= 0 && days <= 60) ||
        (statusFilter === "expired" && days < 0) ||
        (statusFilter === "dispatched" && b.dispatched_qty > 0);
      return matchSearch && matchProd && matchStatus;
    });
  }, [data.batches, search, selectedProductFilter, statusFilter, nowTs]);

  const openNewProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPSku(`SP-${Math.floor(100 + Math.random() * 899)}`);
    setPCategory("Sanitary Pads");
    setPType("Disposable");
    setPBrand("Ritly Care");
    setPPackSize("6");
    setPUnit("Packet");
    setPMaterial("Organic Cotton");
    setPDimensions("240mm Regular");
    setPAbsorbency("High (Up to 8 hrs)");
    setPDesc("");
    setPImageUrl("");
    setShowProductModal(true);
  };

  const openEditProduct = (p: ExtendedProductRecord) => {
    setEditingProduct(p);
    setPName(p.name);
    setPSku(p.sku);
    setPCategory(p.category);
    setPType(p.product_type);
    setPBrand(p.brand);
    setPPackSize(String(p.pack_size || 6));
    setPUnit(p.unit);
    setPMaterial(p.material || "");
    setPDimensions(p.dimensions || "");
    setPAbsorbency(p.absorbency || "");
    setPDesc(p.description || "");
    setPImageUrl(p.image_url || "");
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await runAction(editingProduct ? "update_product" : "add_product", {
        id: editingProduct?.id,
        name: pName,
        sku: pSku,
        category: pCategory,
        product_type: pType,
        brand: pBrand,
        pack_size: Number(pPackSize),
        unit: pUnit,
        material: pMaterial,
        dimensions: pDimensions,
        absorbency: pAbsorbency,
        description: pDesc,
        image_url: pImageUrl,
      });
      setShowProductModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setBusy(false);
    }
  };

  const openNewBatch = () => {
    if (data.products.length === 0) {
      setError("Please add at least one product before registering a batch.");
      return;
    }
    setEditingBatch(null);
    setBProductId(data.products[0].id);
    setBNo(`ABC-SP-${Math.floor(1000 + Math.random() * 8999)}`);
    setBMfg("2026-12-01");
    setBExp("2028-11-30");
    setBQty("25000");
    setBUnitLoc(data.units[0]?.unit_name || "Odisha Unit 01");
    setBRemarks("");
    setBDocUrl("");
    setShowBatchModal(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const prod = data.products.find((p) => p.id === bProductId);
      if (editingBatch) {
        await runAction("update_batch", {
          id: editingBatch.id,
          mfg_date: bMfg,
          expiry_date: bExp,
          unit_location: bUnitLoc,
          remarks: bRemarks,
          document_url: bDocUrl,
        });
      } else {
        await runAction("register_batch", {
          product_id: prod?.id,
          product_name: prod?.name || "Sanitary Pads",
          pack_size: prod?.pack_size || 6,
          batch_no: bNo,
          mfg_date: bMfg,
          expiry_date: bExp,
          quantity: Number(bQty),
          unit_location: bUnitLoc,
          remarks: bRemarks,
          document_url: bDocUrl,
        });
      }
      setShowBatchModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save batch");
    } finally {
      setBusy(false);
    }
  };

  const selectedProdObj = data.products.find((p) => p.id === bProductId);
  const autoTotalUnits = Number(bQty || 0) * (selectedProdObj?.pack_size || 6);

  return (
    <div className="space-y-5">
      {/* Top Sub-tabs & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "products", label: "Products", icon: Box },
            { id: "batches", label: "Batches", icon: Box },
            { id: "history", label: "Batch History", icon: History },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as "products" | "batches" | "history")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                    : "border border-[#E2D6EE] bg-white text-[#3C2B54] hover:bg-[#FAF5FF]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <Plus className="h-4 w-4 text-[#7E22CE]" /> Add Product
          </button>
          <button
            type="button"
            onClick={openNewBatch}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs"
          >
            <Plus className="h-4 w-4" /> Register Batch
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[12.5px] font-medium text-red-700">
          {error}
        </div>
      )}

      {/* PRODUCT SUMMARY + YOUR PRODUCTS */}
      {subTab === "products" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#EFE9F5] bg-gradient-to-br from-[#F7F1FC] to-white p-5 lg:col-span-4">
            <h3 className="text-[14.5px] font-bold text-[#1E1633]">Product Summary</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[22px] font-extrabold text-[#5A155D]">
                  {data.products.length}
                </p>
                <p className="text-[11.5px] text-[#6E6182]">Products</p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#16A34A]">
                  {data.batches.length}
                </p>
                <p className="text-[11.5px] text-[#6E6182]">Total Batches</p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#1E1633]">
                  {data.batches.reduce((s, b) => s + b.available_qty, 0).toLocaleString("en-IN")}
                </p>
                <p className="text-[11.5px] text-[#6E6182]">Available Stock</p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#DC2626]">
                  {nearExpiryCount}
                </p>
                <p className="text-[11.5px] text-[#6E6182]">Batches Near Expiry</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-8">
            <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">
              Your Products ({data.products.length})
            </h3>
            {data.products.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E2D6EE] py-10 text-center text-[13px] text-[#7C718D]">
                No products registered yet. Click <strong>+ Add Product</strong> to create your first product.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {data.products.map((p) => {
                  const pBatches = data.batches.filter((b) => b.product_name === p.name);
                  const pStock = pBatches.reduce((s, b) => s + b.available_qty, 0);
                  return (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#EFE7F5] bg-[#FCFAFE] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {p.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="h-11 w-11 rounded-xl object-cover border border-[#E5DAF0]"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7E22CE]">
                              <Box className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <p className="text-[14px] font-bold text-[#1E1633]">{p.name}</p>
                            <p className="text-[11px] text-[#6E6182]">
                              {p.sku} • {p.category} ({p.status})
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="rounded-lg p-1.5 text-[#5E5272] hover:bg-[#EFE2F7]"
                            title="Edit Product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              runAction("archive_product", {
                                id: p.id,
                                status: p.status === "Archived" ? "Active" : "Archived",
                              })
                            }
                            className="rounded-lg p-1.5 text-[#5E5272] hover:bg-[#EFE2F7]"
                            title="Archive / Activate"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await runAction("delete_product", { id: p.id });
                              } catch (err) {
                                setError(err instanceof Error ? err.message : "Delete failed");
                              }
                            }}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            title="Delete Product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[#EFE7F5] pt-2.5 text-[12px]">
                        <span>Batches: <strong>{pBatches.length}</strong></span>
                        <span>Available Stock: <strong>{pStock.toLocaleString("en-IN")}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BATCH DETAILS TABLE */}
      {(subTab === "products" || subTab === "batches") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[15.5px] font-bold text-[#1E1633]">
              Batch Details ({filteredBatches.length})
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={selectedProductFilter}
                onChange={(e) => setSelectedProductFilter(e.target.value)}
                className="h-9 rounded-xl border border-[#E2D6EE] px-3 text-[12px]"
              >
                <option value="all">All Products</option>
                {data.products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C718D]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Batch No..."
                  className="h-9 rounded-xl border border-[#E2D6EE] bg-[#FAF8FC] pr-3 pl-8 text-[12px]"
                />
              </div>
            </div>
          </div>

          <div className="mb-3 flex flex-wrap gap-2 text-[11.5px] font-semibold">
            {[
              { id: "all", label: `All Batches (${data.batches.length})` },
              { id: "active", label: "Active" },
              { id: "near_expiry", label: `Near Expiry (${nearExpiryCount})` },
              { id: "expired", label: "Expired" },
              { id: "dispatched", label: "Dispatched" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-full px-3 py-1 ${
                  statusFilter === pill.id
                    ? "bg-[#7E22CE] text-white"
                    : "bg-[#F4EEF9] text-[#4C3E61]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2.5 pr-3">Batch No.</th>
                  <th className="py-2.5 pr-3">Product</th>
                  <th className="py-2.5 pr-3">Mfg Date</th>
                  <th className="py-2.5 pr-3">Expiry Date</th>
                  <th className="py-2.5 pr-3">Quantity</th>
                  <th className="py-2.5 pr-3">Quality</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3">Available</th>
                  <th className="py-2.5 pr-3">Dispatched</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {filteredBatches.map((b) => {
                  const badge = computeExpiryBadge(b);
                  return (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{b.batch_no}</td>
                      <td className="py-2.5 pr-3">{b.product_name}</td>
                      <td className="py-2.5 pr-3">{b.mfg_date}</td>
                      <td className="py-2.5 pr-3">{b.expiry_date}</td>
                      <td className="py-2.5 pr-3">{b.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            b.quality_status === "Approved"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : b.quality_status === "Rejected"
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {b.quality_status}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold">{b.available_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 pr-3">{b.dispatched_qty.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 text-right space-x-1">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/traceability", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "ensure_batch_qr",
                                payload: { batch_id: b.id },
                              }),
                            });
                            if (res.ok) {
                              const json = await res.json();
                              setQrBatch(json.batch || b);
                            } else {
                              setQrBatch(b);
                            }
                          }}
                          title="Generate / View QR & Journey"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F3E8FF] px-2 py-1 text-[11px] font-bold text-[#7E22CE] hover:bg-[#E9D5FF]"
                        >
                          <QrCode className="h-3.5 w-3.5" /> QR
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewingBatch(b)}
                          className="rounded-lg p-1.5 text-[#5E5272] hover:bg-[#EFE2F7]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBatch(b);
                            setBMfg(b.mfg_date);
                            setBExp(b.expiry_date);
                            setBUnitLoc(b.unit_location);
                            setBRemarks(b.remarks || "");
                            setBDocUrl(b.document_url || "");
                            setShowBatchModal(true);
                          }}
                          className="rounded-lg p-1.5 text-[#5E5272] hover:bg-[#EFE2F7]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredBatches.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-[#7C718D]">
                      No batches match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BATCH HISTORY TAB */}
      {subTab === "history" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15.5px] font-bold text-[#1E1633]">
            Batch Modification & Activity History ({data.batchHistory.length})
          </h3>
          <div className="divide-y divide-[#F4EEF9] text-[12.5px]">
            {data.batchHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap justify-between gap-2 py-3">
                <div>
                  <span className="font-bold text-[#5A155D]">{h.batch_no}</span> —{" "}
                  <span className="font-semibold">{h.action}</span>
                  <p className="text-[12px] text-[#6E6182]">{h.details}</p>
                </div>
                <div className="text-right text-[11.5px] text-[#7C718D]">
                  <p>{h.performed_by}</p>
                  <p>{new Date(h.created_at).toLocaleString("en-IN")}</p>
                </div>
              </div>
            ))}
            {data.batchHistory.length === 0 && (
              <p className="py-6 text-center text-[#7C718D]">No batch history recorded yet.</p>
            )}
          </div>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h3>
              <button type="button" onClick={() => setShowProductModal(false)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Product Name *</label>
                <input required value={pName} onChange={(e) => setPName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">SKU / Product Code *</label>
                <input required value={pSku} onChange={(e) => setPSku(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Category *</label>
                <select value={pCategory} onChange={(e) => setPCategory(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option>Sanitary Pads</option>
                  <option>Reusable Cloth Pads</option>
                  <option>Menstrual Cups</option>
                  <option>Others</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Product Type</label>
                <select value={pType} onChange={(e) => setPType(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                  <option>Disposable</option>
                  <option>Reusable</option>
                  <option>Medical-Grade Silicone</option>
                  <option>Hygiene Kit</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Brand / Variant</label>
                <input value={pBrand} onChange={(e) => setPBrand(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Pack Size</label>
                  <input type="number" value={pPackSize} onChange={(e) => setPPackSize(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold">Unit</label>
                  <select value={pUnit} onChange={(e) => setPUnit(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                    <option>Packet</option>
                    <option>Piece</option>
                    <option>Carton</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">
                  {pCategory === "Menstrual Cups" ? "Silicone Grade" : "Material"}
                </label>
                <input value={pMaterial} onChange={(e) => setPMaterial(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">
                  {pCategory === "Menstrual Cups" ? "Capacity / Size" : "Dimensions / Absorbency"}
                </label>
                <input value={pDimensions} onChange={(e) => setPDimensions(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Description</label>
                <textarea rows={2} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-xl border border-[#E2D6EE] p-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Product Image (Supabase Storage)</label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D] hover:bg-[#FAF5FF]">
                  <Upload className="h-4 w-4" />
                  <span>{pImageUrl ? "Image Uploaded ✓ (Replace)" : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f, "product-images");
                        setPImageUrl(url);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowProductModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REGISTER / EDIT BATCH MODAL */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveBatch}
            className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">
                {editingBatch ? `Edit Batch ${editingBatch.batch_no}` : "Register Batch"}
              </h3>
              <button type="button" onClick={() => setShowBatchModal(false)}>
                <X className="h-5 w-5 text-[#6E6182]" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {!editingBatch && (
                <>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold">Product *</label>
                    <select value={bProductId} onChange={(e) => setBProductId(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                      {data.products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold">Batch Number *</label>
                    <input required value={bNo} onChange={(e) => setBNo(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                  </div>
                </>
              )}
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Manufacturing Date *</label>
                <input required type="date" value={bMfg} onChange={(e) => setBMfg(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold">Expiry Date *</label>
                <input required type="date" value={bExp} onChange={(e) => setBExp(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              {!editingBatch && (
                <>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold">Production Quantity *</label>
                    <input required type="number" value={bQty} onChange={(e) => setBQty(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold">Total Units (Auto)</label>
                    <div className="flex h-10 items-center rounded-xl bg-[#F3E8FF] px-3 text-[13px] font-bold text-[#5A155D]">
                      {autoTotalUnits.toLocaleString("en-IN")} units
                    </div>
                  </div>
                </>
              )}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Manufacturing Unit</label>
                <input value={bUnitLoc} onChange={(e) => setBUnitLoc(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11.5px] font-semibold">Batch Document (COA / QC Sheet)</label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
                  <Upload className="h-4 w-4" />
                  <span>{bDocUrl ? "Document Uploaded ✓" : "Upload Document"}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        const url = await uploadFile(f, "batch-documents");
                        setBDocUrl(url);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowBatchModal(false)} className="rounded-xl border border-[#DFD2EC] px-4 py-2 text-[12.5px] font-semibold">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2 text-[12.5px] font-semibold text-white">
                {busy ? "Saving..." : editingBatch ? "Save Changes" : "Register Batch"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW BATCH MODAL */}
      {viewingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFE7F5] pb-3">
              <h3 className="text-[17px] font-extrabold text-[#25153A]">{viewingBatch.batch_no}</h3>
              <button type="button" onClick={() => setViewingBatch(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#F3EEFF] p-3">
                <p className="text-[16px] font-extrabold">{viewingBatch.quantity.toLocaleString("en-IN")}</p>
                <p className="text-[10.5px] text-[#6E6182]">Total</p>
              </div>
              <div className="rounded-xl bg-[#ECF9F0] p-3">
                <p className="text-[16px] font-extrabold">{viewingBatch.available_qty.toLocaleString("en-IN")}</p>
                <p className="text-[10.5px] text-[#6E6182]">Available</p>
              </div>
              <div className="rounded-xl bg-[#ECF4FF] p-3">
                <p className="text-[16px] font-extrabold">{viewingBatch.dispatched_qty.toLocaleString("en-IN")}</p>
                <p className="text-[10.5px] text-[#6E6182]">Dispatched</p>
              </div>
            </div>
            <dl className="space-y-1.5 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-[#6E6182]">Product</dt><dd className="font-semibold">{viewingBatch.product_name}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Mfg / Expiry</dt><dd className="font-semibold">{viewingBatch.mfg_date} → {viewingBatch.expiry_date}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Unit</dt><dd className="font-semibold">{viewingBatch.unit_location}</dd></div>
              <div className="flex justify-between"><dt className="text-[#6E6182]">Quality Status</dt><dd className="font-semibold">{viewingBatch.quality_status}</dd></div>
            </dl>
            {viewingBatch.document_url && (
              <a href={viewingBatch.document_url} target="_blank" rel="noreferrer" className="block text-center text-[12.5px] font-semibold text-[#7E22CE] hover:underline">
                Download Batch Document ↗
              </a>
            )}
          </div>
        </div>
      )}
      <BatchQrTraceabilityModal batch={qrBatch} onClose={() => setQrBatch(null)} />
    </div>
  );
}

