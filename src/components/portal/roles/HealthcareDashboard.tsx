"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Box,
  Home,
  Plus,
  ShoppingCart,
  Stethoscope,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { GeminiInsightsCard } from "@/components/shared/GeminiInsightsCard";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "consultations", label: "Patient Consultations", icon: Stethoscope },
  { id: "request", label: "Place Supply Request", icon: ShoppingCart },
  { id: "inventory", label: "Inventory & Supplies", icon: Box },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
];

export function HealthcareDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  // Consultation form
  const [ageGroup, setAgeGroup] = useState("15 - 19 yrs");
  const [serviceType, setServiceType] = useState("Menstrual Health (Counselling)");
  const [followUp, setFollowUp] = useState(true);

  // Supply request
  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("3000");

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const myConsultations = useMemo(
    () => data.consultations.filter((c) => c.org_id === org.id),
    [data.consultations, org.id]
  );

  const myRequests = useMemo(
    () => data.supplyRequests.filter((r) => r.requester_org_id === org.id),
    [data.supplyRequests, org.id]
  );

  const handleAddConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_consultation", {
        patient_age_group: ageGroup,
        service_type: serviceType,
        follow_up: followUp,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRequestSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    const wh = warehouses.find((w) => w.id === warehouseId) || warehouses[0];
    setBusy(true);
    try {
      await runAction("create_supply_request", {
        requester_name: org.org_name,
        requester_type: org.org_type,
        warehouse_org_id: wh?.id || null,
        warehouse_name: wh?.org_name || "Central Warehouse",
        product_name: productName,
        quantity: Number(qty),
        district: org.district,
      });
      setActiveTab("inventory");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified Provider"
      title="Healthcare Provider Dashboard"
      subtitle="Provide menstrual health services, manage supplies, and report community health insights"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Total Consultations</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myConsultations.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Follow-ups Needed</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myConsultations.filter((c) => c.follow_up).length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Supply Requests</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myRequests.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <p className="text-[12px] font-medium text-[#5E5272]">Delivered Supplies</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#1A132B]">
                {myRequests
                  .filter((r) => r.status === "Delivered")
                  .reduce((s, r) => s + r.quantity, 0)
                  .toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#1E1633]">
                Recent Consultations
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("consultations")}
                className="rounded-xl bg-[#7E22CE] px-3.5 py-1.5 text-[12px] font-semibold text-white"
              >
                + Record Consultation
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Visit ID</th>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Service Type</th>
                    <th className="py-2 pr-3">Age Group</th>
                    <th className="py-2">Follow-up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {myConsultations.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{c.visit_id}</td>
                      <td className="py-2.5 pr-3">{c.visit_date}</td>
                      <td className="py-2.5 pr-3">{c.service_type}</td>
                      <td className="py-2.5 pr-3">{c.patient_age_group}</td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            c.follow_up
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : "bg-[#FEE2E2] text-[#B91C1C]"
                          }`}
                        >
                          {c.follow_up ? "Yes" : "No"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {myConsultations.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#7C718D]">
                        No consultations logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === "consultations" && (
        <form
          onSubmit={handleAddConsultation}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            + Record Clinical Consultation
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option>Menstrual Health (Counselling)</option>
              <option>PCOS / Hormonal Issue</option>
              <option>Reproductive Health</option>
              <option>Menstrual Health (Follow-up)</option>
            </select>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option>10 - 14 yrs</option>
              <option>15 - 19 yrs</option>
              <option>20 - 29 yrs</option>
              <option>30 - 39 yrs</option>
            </select>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold">
              <input
                type="checkbox"
                checked={followUp}
                onChange={(e) => setFollowUp(e.target.checked)}
                className="h-4 w-4 accent-[#7E22CE]"
              />
              Follow-up Required
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Save Consultation
          </button>
        </form>
      )}

      {activeTab === "request" && (
        <form
          onSubmit={handleRequestSupply}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            Place Clinical Supply Request
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option value="">Central Warehouse</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.org_name}
                </option>
              ))}
            </select>
            <select
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            >
              <option>Sanitary Pads</option>
              <option>Menstrual Cups</option>
              <option>Reusable Cloth Pads</option>
            </select>
            <input
              type="number"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            Submit Supply Request
          </button>
        </form>
      )}

      {activeTab === "inventory" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">
            Supply Requests & Deliveries ({myRequests.length})
          </h3>
          <div className="space-y-2 text-[12.5px]">
            {myRequests.map((r) => (
              <div key={r.id} className="flex justify-between rounded-xl border border-[#F2ECF7] p-3">
                <span><strong>{r.request_no}</strong> — {r.product_name} ({r.quantity.toLocaleString("en-IN")})</span>
                <span className="font-semibold text-[#16A34A]">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <GeminiInsightsCard
          role="Healthcare Provider"
          metricsSummary={{
            consultations: myConsultations.length,
            supplyRequests: myRequests.length,
          }}
        />
      )}
    </PortalLayout>
  );
}

