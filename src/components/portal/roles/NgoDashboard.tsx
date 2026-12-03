"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Box,
  Calendar,
  HelpCircle,
  Home,
  MapPin,
  Plus,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { OpenStreetMapView } from "@/components/shared/OpenStreetMapView";
import { RoleReportsModule } from "@/components/shared/RoleReportsModule";
import { useOrgOperations } from "@/hooks/useOrgOperations";
import { OrgEmployeesModule } from "@/components/portal/roles/shared/OrgEmployeesModule";
import { NgoHealthcareOpsPanel } from "@/components/portal/roles/shared/NgoHealthcareOpsPanel";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "employees", label: "Employees & Staff", icon: Users },
  { id: "mobile_ops", label: "Field Ops & Analytics", icon: Calendar },
  { id: "request", label: "Place Supply Request", icon: ShoppingCart },
  { id: "orders", label: "My Orders & Deliveries", icon: Box },
  { id: "inventory", label: "Inventory & Stock", icon: Box },
  { id: "beneficiaries", label: "Beneficiary Management", icon: Users },
  { id: "outreach", label: "Distribution & Outreach", icon: Calendar },
  { id: "reports", label: "Program & Activity Reports", icon: BarChart3 },
  { id: "grievance", label: "Grievance & Support", icon: HelpCircle },
  { id: "settings", label: "Profile & Settings", icon: Settings },
];

export function NgoDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const { ops, runOp } = useOrgOperations("ngo");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("5000");

  const [campTitle, setCampTitle] = useState("Menstrual Health Awareness Camp");
  const [benCount, setBenCount] = useState("250");
  const [grievanceSub, setGrievanceSub] = useState("");
  const [grievanceDesc, setGrievanceDesc] = useState("");

  const warehouses = useMemo(
    () => data.partners.filter((p) => p.org_type === "Warehouse"),
    [data.partners]
  );

  const myRequests = useMemo(
    () => data.supplyRequests.filter((r) => r.requester_org_id === org.id),
    [data.supplyRequests, org.id]
  );

  const myLogs = useMemo(
    () => data.beneficiaryLogs.filter((l) => l.org_id === org.id),
    [data.beneficiaryLogs, org.id]
  );

  const myGrievances = useMemo(
    () => data.grievances.filter((g) => g.org_id === org.id),
    [data.grievances, org.id]
  );

  const delivered = myRequests.filter((r) => r.status === "Delivered");
  const inTransit = myRequests.filter((r) => r.status === "In Transit");
  const pending = myRequests.filter((r) => r.status === "Pending");
  const beneficiariesReached = myLogs.reduce((s, l) => s + l.beneficiary_count, 0);

  const productAllocation = useMemo(() => {
    const map: Record<string, number> = {};
    myRequests.forEach((r) => {
      map[r.product_name] = (map[r.product_name] || 0) + r.quantity;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [myRequests]);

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
      setActiveTab("orders");
    } finally {
      setBusy(false);
    }
  };

  const handleAddCamp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_beneficiary_log", {
        org_type: org.org_type,
        log_type: "Awareness Camp",
        title: campTitle,
        beneficiary_count: Number(benCount),
        quantity_used: Number(benCount) * 2,
        district: org.district,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGrievance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grievanceSub.trim()) return;
    setBusy(true);
    try {
      await runAction("add_grievance", {
        org_name: org.org_name,
        org_type: org.org_type,
        subject: grievanceSub,
        description: grievanceDesc,
      });
      setGrievanceSub("");
      setGrievanceDesc("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalLayout
      org={org}
      roleBadge="Verified NGO"
      title="NGO Partner Dashboard"
      subtitle="Request, receive, distribute and report menstrual health product access for your programs"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSignOut={onSignOut}
    >
      {activeTab === "dashboard" && (
        <>
          {/* 5 KPI Cards */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Total Requests</p>
              <p className="mt-1 text-[22px] font-extrabold">{myRequests.length}</p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Fulfilled Requests</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#16A34A]">{delivered.length}</p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-[11.5px] font-medium text-[#5E5272]">In Transit</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#D97706]">{inTransit.length}</p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Pending</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#DC2626]">{pending.length}</p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-4 transition-transform hover:-translate-y-0.5">
              <p className="text-[11.5px] font-medium text-[#5E5272]">Beneficiaries Reached</p>
              <p className="mt-1 text-[22px] font-extrabold text-[#2563EB]">{beneficiariesReached.toLocaleString("en-IN")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <MapPin className="h-4 w-4 text-[#7E22CE]" /> Distribution Coverage (OpenStreetMap)
              </h3>
              <OpenStreetMapView
                heightClass="h-48"
                markers={[
                  { id: "ngo-hub", label: `${org.org_name} (${org.district})`, lat: 20.4625, lng: 85.883, color: "#DB2777" },
                ]}
              />
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Product-wise Allocation</h3>
              <div className="space-y-2.5 text-[12px]">
                {productAllocation.map((p) => (
                  <div key={p.label} className="flex justify-between rounded-xl bg-[#FAF8FC] p-2.5">
                    <span className="font-semibold">{p.label}</span>
                    <span className="font-bold text-[#7E22CE]">{p.value.toLocaleString("en-IN")} units</span>
                  </div>
                ))}
                {productAllocation.length === 0 && <p className="text-[#7C718D]">No allocations yet.</p>}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3 space-y-2">
              <h3 className="mb-2 text-[14.5px] font-bold text-[#1E1633]">Quick Actions</h3>
              <button type="button" onClick={() => setActiveTab("request")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF5FF] px-3.5 py-2 text-[12px] font-semibold text-[#5A155D]">
                <span>Place Supply Request</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("orders")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Track My Orders</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("outreach")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Log Awareness Camp</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("reports")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Download Reports</span><span>›</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">Recent Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                    <th className="py-2 pr-3">Order No.</th>
                    <th className="py-2 pr-3">Warehouse</th>
                    <th className="py-2 pr-3">Product</th>
                    <th className="py-2 pr-3">Quantity</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EEF9]">
                  {myRequests.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{r.request_no}</td>
                      <td className="py-2.5 pr-3">{r.warehouse_name}</td>
                      <td className="py-2.5 pr-3">{r.product_name}</td>
                      <td className="py-2.5 pr-3">{r.quantity.toLocaleString("en-IN")}</td>
                      <td className="py-2.5 font-semibold text-[#16A34A]">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === "request" && (
        <form onSubmit={handleRequestSupply} className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl">
          <h3 className="text-[16px] font-bold text-[#1E1633]">Place NGO Supply Request</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option value="">Central Warehouse</option>
              {warehouses.map((w) => (<option key={w.id} value={w.id}>{w.org_name}</option>))}
            </select>
            <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Sanitary Pads</option>
              <option>Reusable Cloth Pads</option>
              <option>Menstrual Cups</option>
            </select>
            <input type="number" required value={qty} onChange={(e) => setQty(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
          </div>
          <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2.5 text-[13px] font-semibold text-white">
            {busy ? "Submitting..." : "Submit Request"}
          </button>
        </form>
      )}

      {(activeTab === "orders" || activeTab === "inventory") && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">My Orders & Deliveries ({myRequests.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Order No.</th>
                  <th className="py-2 pr-3">Warehouse</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Qty</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {myRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{r.request_no}</td>
                    <td className="py-2.5 pr-3">{r.warehouse_name}</td>
                    <td className="py-2.5 pr-3">{r.product_name}</td>
                    <td className="py-2.5 pr-3">{r.quantity.toLocaleString("en-IN")}</td>
                    <td className="py-2.5 font-semibold text-[#16A34A]">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === "outreach" || activeTab === "beneficiaries") && (
        <div className="space-y-4">
          <form onSubmit={handleAddCamp} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">+ Log Awareness Camp / Outreach Activity</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={campTitle} onChange={(e) => setCampTitle(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="number" value={benCount} onChange={(e) => setBenCount(e.target.value)} placeholder="Beneficiaries Reached" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Save Program Log
            </button>
          </form>
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            {myLogs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-[#F4EEF9] py-2.5 text-[12.5px]">
                <span><strong>{l.title}</strong> — {l.beneficiary_count} women & girls</span>
                <span className="text-[#6E6182]">{l.log_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <RoleReportsModule
          role="NGO"
          reportTitle="NGO Program & Impact Analytics"
          kpis={[
            { label: "Total Requests", value: myRequests.length },
            { label: "Fulfilled", value: delivered.length },
            { label: "Awareness Camps", value: myLogs.length },
            { label: "Beneficiaries Reached", value: beneficiariesReached.toLocaleString("en-IN") },
          ]}
          chartTitle="Product-wise Allocation"
          bars={productAllocation.length > 0 ? productAllocation : [{ label: "Sanitary Pads", value: 0 }]}
          rows={myRequests.map((r) => ({
            RequestNo: r.request_no,
            Product: r.product_name,
            Quantity: r.quantity,
            Status: r.status,
          }))}
          metricsSummary={{ totalRequests: myRequests.length, delivered: delivered.length, campsLogged: myLogs.length, beneficiariesReached }}
        />
      )}

      {activeTab === "grievance" && (
        <div className="space-y-4">
          <form onSubmit={handleGrievance} className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-3 max-w-xl">
            <h3 className="text-[16px] font-bold text-[#1E1633]">Grievance & Support</h3>
            <input required value={grievanceSub} onChange={(e) => setGrievanceSub(e.target.value)} placeholder="Subject" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            <textarea required value={grievanceDesc} onChange={(e) => setGrievanceDesc(e.target.value)} placeholder="Describe your issue..." rows={3} className="w-full rounded-xl border border-[#E2D6EE] p-3 text-[12.5px]" />
            <button type="submit" disabled={busy} className="rounded-xl bg-[#7E22CE] px-5 py-2 text-[13px] font-semibold text-white">Submit</button>
          </form>
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            {myGrievances.map((g) => (
              <div key={g.id} className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]">
                <span><strong>{g.subject}</strong> — {g.description}</span>
                <span className="font-semibold text-[#7E22CE]">{g.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "employees" && (
        <OrgEmployeesModule orgType="ngo" ops={ops} runOp={runOp} />
      )}

      {activeTab === "mobile_ops" && (
        <NgoHealthcareOpsPanel orgType="ngo" ops={ops} runOp={runOp} />
      )}

      {activeTab === "settings" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6">
          <h3 className="text-[16px] font-bold text-[#1E1633]">NGO Profile</h3>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2">
            <div><dt className="text-[#6E6182]">NGO Name</dt><dd className="font-semibold">{org.org_name}</dd></div>
            <div><dt className="text-[#6E6182]">Address</dt><dd className="font-semibold">{org.address}, {org.district}, {org.state}</dd></div>
            <div><dt className="text-[#6E6182]">Contact</dt><dd className="font-semibold">{org.contact_person} ({org.phone})</dd></div>
            <div><dt className="text-[#6E6182]">Email</dt><dd className="font-semibold">{org.email}</dd></div>
          </dl>
        </div>
      )}
    </PortalLayout>
  );
}
