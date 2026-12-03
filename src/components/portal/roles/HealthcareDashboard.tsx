"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  Box,
  Calendar,
  HelpCircle,
  Home,
  Plus,
  Settings,
  ShoppingCart,
  Stethoscope,
  Users,
} from "lucide-react";
import type { OrganizationRecord } from "@/types/organization";
import { useSupplyChainData } from "@/hooks/useSupplyChainData";
import { PortalLayout, type PortalNavItem } from "@/components/portal/PortalLayout";
import { RoleReportsModule } from "@/components/shared/RoleReportsModule";
import { useOrgOperations } from "@/hooks/useOrgOperations";
import { OrgEmployeesModule } from "@/components/portal/roles/shared/OrgEmployeesModule";
import { NgoHealthcareOpsPanel } from "@/components/portal/roles/shared/NgoHealthcareOpsPanel";

const NAV_ITEMS: PortalNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "employees", label: "Employees & Staff", icon: Users },
  { id: "mobile_ops", label: "Facility Ops & Compliance", icon: Box },
  { id: "consultations", label: "Patient Consultations", icon: Stethoscope },
  { id: "inventory", label: "Inventory & Supplies", icon: Box },
  { id: "request", label: "Place Supply Request", icon: ShoppingCart },
  { id: "awareness", label: "Health Education & Awareness", icon: Users },
  { id: "reports", label: "Reports & Analytics", icon: BarChart3 },
  { id: "grievance", label: "Grievance & Support", icon: HelpCircle },
  { id: "settings", label: "Profile & Settings", icon: Settings },
];

export function HealthcareDashboard({
  org,
  onSignOut,
}: {
  org: OrganizationRecord;
  onSignOut: () => void;
}) {
  const { data, runAction } = useSupplyChainData();
  const { ops, runOp } = useOrgOperations("healthcare");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [busy, setBusy] = useState(false);

  const [ageGroup, setAgeGroup] = useState("15 - 19 yrs");
  const [serviceType, setServiceType] = useState("Menstrual Health (Counselling)");
  const [followUp, setFollowUp] = useState(true);

  const [warehouseId, setWarehouseId] = useState("");
  const [productName, setProductName] = useState("Sanitary Pads");
  const [qty, setQty] = useState("3000");

  const [sessionTitle, setSessionTitle] = useState("Adolescent Hygiene & PCOS Awareness");
  const [sessionCount, setSessionCount] = useState("80");
  const [grievanceSub, setGrievanceSub] = useState("");
  const [grievanceDesc, setGrievanceDesc] = useState("");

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

  const myLogs = useMemo(
    () => data.beneficiaryLogs.filter((l) => l.org_id === org.id),
    [data.beneficiaryLogs, org.id]
  );

  const myGrievances = useMemo(
    () => data.grievances.filter((g) => g.org_id === org.id),
    [data.grievances, org.id]
  );

  const deliveredStock = myRequests
    .filter((r) => r.status === "Delivered")
    .reduce((s, r) => s + r.quantity, 0);

  const serviceBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    myConsultations.forEach((c) => {
      map[c.service_type] = (map[c.service_type] || 0) + 1;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [myConsultations]);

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

  const handleAddAwareness = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_beneficiary_log", {
        org_type: org.org_type,
        log_type: "Health Session",
        title: sessionTitle,
        beneficiary_count: Number(sessionCount),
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
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Consultations</p>
              <p className="mt-1 text-[20px] font-extrabold">{myConsultations.length}</p>
            </div>
            <div className="rounded-2xl border border-[#EAD9FF] bg-[#F6EEFF] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Follow-ups</p>
              <p className="mt-1 text-[20px] font-extrabold">{myConsultations.filter((c) => c.follow_up).length}</p>
            </div>
            <div className="rounded-2xl border border-[#DCEBFF] bg-[#ECF4FF] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Beneficiaries</p>
              <p className="mt-1 text-[20px] font-extrabold">{myLogs.reduce((s, l) => s + l.beneficiary_count, 0)}</p>
            </div>
            <div className="rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Available Stock</p>
              <p className="mt-1 text-[20px] font-extrabold">{deliveredStock.toLocaleString("en-IN")}</p>
            </div>
            <div className="rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Health Sessions</p>
              <p className="mt-1 text-[20px] font-extrabold">{myLogs.length}</p>
            </div>
            <div className="rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-3.5 transition-transform hover:-translate-y-0.5">
              <p className="text-[11px] text-[#5E5272]">Supply Requests</p>
              <p className="mt-1 text-[20px] font-extrabold">{myRequests.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-5">
              <h3 className="mb-3 text-[14.5px] font-bold text-[#1E1633]">Service Utilization</h3>
              <div className="space-y-2 text-[12px]">
                {serviceBreakdown.map((s) => (
                  <div key={s.label} className="flex justify-between rounded-xl bg-[#FAF8FC] p-2.5">
                    <span className="font-semibold">{s.label}</span>
                    <span className="font-bold text-[#7E22CE]">{s.value} visits</span>
                  </div>
                ))}
                {serviceBreakdown.length === 0 && <p className="text-[#7C718D]">No consultations recorded yet.</p>}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-[14.5px] font-bold text-[#1E1633]">
                <Bell className="h-4 w-4 text-[#EF4444]" /> Alerts & Notifications
              </h3>
              <div className="space-y-2 text-[12px]">
                {deliveredStock === 0 && (
                  <div className="rounded-xl bg-[#FEF2F2] p-2.5 text-[#991B1B]">
                    ⚠ Clinical supply stock is 0. Place a supply request.
                  </div>
                )}
                {myRequests.filter((r) => r.status === "Delivered").slice(0, 2).map((r) => (
                  <div key={r.id} className="rounded-xl bg-[#ECFDF3] p-2.5 text-[#166534]">
                    ✓ Supply {r.request_no} ({r.quantity.toLocaleString("en-IN")} {r.product_name}) delivered.
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5 lg:col-span-3 space-y-2">
              <h3 className="mb-2 text-[14.5px] font-bold text-[#1E1633]">Quick Actions</h3>
              <button type="button" onClick={() => setActiveTab("request")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF5FF] px-3.5 py-2 text-[12px] font-semibold text-[#5A155D]">
                <span>Request Supplies</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("consultations")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Record Consultation</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("awareness")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Add Awareness Session</span><span>›</span>
              </button>
              <button type="button" onClick={() => setActiveTab("reports")} className="flex w-full items-center justify-between rounded-xl bg-[#FAF8FC] px-3.5 py-2 text-[12px] font-semibold text-[#3C2B54]">
                <span>Generate Report</span><span>›</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">Recent Consultations</h3>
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
                  {myConsultations.slice(0, 5).map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#5A155D]">{c.visit_id}</td>
                      <td className="py-2.5 pr-3">{c.visit_date}</td>
                      <td className="py-2.5 pr-3">{c.service_type}</td>
                      <td className="py-2.5 pr-3">{c.patient_age_group}</td>
                      <td className="py-2.5 font-semibold">{c.follow_up ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === "consultations" && (
        <form onSubmit={handleAddConsultation} className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl">
          <h3 className="text-[16px] font-bold text-[#1E1633]">+ Record Clinical Consultation</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Menstrual Health (Counselling)</option>
              <option>PCOS / Hormonal Issue</option>
              <option>Reproductive Health</option>
              <option>Menstrual Health (Follow-up)</option>
            </select>
            <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>10 - 14 yrs</option>
              <option>15 - 19 yrs</option>
              <option>20 - 29 yrs</option>
              <option>30 - 39 yrs</option>
            </select>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold">
              <input type="checkbox" checked={followUp} onChange={(e) => setFollowUp(e.target.checked)} className="h-4 w-4 accent-[#7E22CE]" />
              Follow-up Required
            </label>
          </div>
          <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-5 py-2.5 text-[13px] font-semibold text-white">
            <Plus className="h-4 w-4" /> Save Consultation
          </button>
        </form>
      )}

      {activeTab === "request" && (
        <form onSubmit={handleRequestSupply} className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl">
          <h3 className="text-[16px] font-bold text-[#1E1633]">Place Clinical Supply Request</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option value="">Central Warehouse</option>
              {warehouses.map((w) => (<option key={w.id} value={w.id}>{w.org_name}</option>))}
            </select>
            <select value={productName} onChange={(e) => setProductName(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
              <option>Sanitary Pads</option>
              <option>Menstrual Cups</option>
              <option>Reusable Cloth Pads</option>
            </select>
            <input type="number" required value={qty} onChange={(e) => setQty(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
          </div>
          <button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-5 py-2.5 text-[13px] font-semibold text-white">
            Submit Supply Request
          </button>
        </form>
      )}

      {activeTab === "inventory" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#1E1633]">Supply Requests & Deliveries ({myRequests.length})</h3>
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

      {activeTab === "awareness" && (
        <div className="space-y-4">
          <form onSubmit={handleAddAwareness} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">+ Add Health Education / Awareness Session</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="number" value={sessionCount} onChange={(e) => setSessionCount(e.target.value)} placeholder="Participants" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Calendar className="h-4 w-4" /> Save Session
            </button>
          </form>
          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            {myLogs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-[#F4EEF9] py-2 text-[12.5px]">
                <span><strong>{l.title}</strong> — {l.beneficiary_count} participants</span>
                <span className="text-[#6E6182]">{l.log_date}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <RoleReportsModule
          role="Healthcare Provider"
          reportTitle="Clinical & Community Health Analytics"
          kpis={[
            { label: "Total Consultations", value: myConsultations.length },
            { label: "Follow-ups", value: myConsultations.filter((c) => c.follow_up).length },
            { label: "Health Sessions", value: myLogs.length },
            { label: "Stock Delivered", value: deliveredStock.toLocaleString("en-IN") },
          ]}
          chartTitle="Consultations by Service Type"
          bars={serviceBreakdown.length > 0 ? serviceBreakdown : [{ label: "Menstrual Health", value: 0 }]}
          rows={myConsultations.map((c) => ({
            VisitID: c.visit_id,
            Date: c.visit_date,
            Service: c.service_type,
            AgeGroup: c.patient_age_group,
            FollowUp: c.follow_up ? "Yes" : "No",
          }))}
          metricsSummary={{ consultations: myConsultations.length, supplyRequests: myRequests.length, healthSessions: myLogs.length }}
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
        <OrgEmployeesModule orgType="healthcare" ops={ops} runOp={runOp} />
      )}

      {activeTab === "mobile_ops" && (
        <NgoHealthcareOpsPanel orgType="healthcare" ops={ops} runOp={runOp} />
      )}

      {activeTab === "settings" && (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-6">
          <h3 className="text-[16px] font-bold text-[#1E1633]">Healthcare Provider Profile</h3>
          <dl className="mt-4 grid grid-cols-1 gap-3 text-[13px] sm:grid-cols-2">
            <div><dt className="text-[#6E6182]">Facility Name</dt><dd className="font-semibold">{org.org_name}</dd></div>
            <div><dt className="text-[#6E6182]">Address</dt><dd className="font-semibold">{org.address}, {org.district}, {org.state}</dd></div>
            <div><dt className="text-[#6E6182]">Contact</dt><dd className="font-semibold">{org.contact_person} ({org.phone})</dd></div>
            <div><dt className="text-[#6E6182]">Email</dt><dd className="font-semibold">{org.email}</dd></div>
          </dl>
        </div>
      )}
    </PortalLayout>
  );
}
