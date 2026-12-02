"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Factory,
  FileText,
  GraduationCap,
  Handshake,
  HeartPulse,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { OrganizationRecord, OrgStatus, OrgType } from "@/types/organization";

export function ApprovalVerificationView() {
  const [requests, setRequests] = useState<OrganizationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "organization" | "user" | "role" | "other"
  >("organization");
  const [detailTab, setDetailTab] = useState<"info" | "docs">("info");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/admin/organizations");
      if (res.ok) {
        const data = await res.json();
        const list: OrganizationRecord[] = data.organizations || [];
        setRequests(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();

    // Real-time Supabase listener for live organization registrations & status changes
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel("admin-organizations-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "organizations" },
          () => {
            fetchRequests();
          }
        )
        .subscribe();
    } catch {
      // Fallback if client env missing
    }

    return () => {
      if (channel) {
        try {
          const supabase = createClient();
          supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (id: string, status: OrgStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/organizations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const { organization } = await res.json();
        setRequests((prev) =>
          prev.map((item) => (item.id === id ? organization : item))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(
      (r) => r.status === "pending" || r.status === "under_review"
    ).length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    return { total, pending, approved, rejected };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        r.org_name.toLowerCase().includes(q) ||
        r.application_id.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q);
      const matchesType = typeFilter === "all" || r.org_type === typeFilter;
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [requests, search, typeFilter, statusFilter]);

  const selectedOrg = useMemo(
    () => requests.find((r) => r.id === selectedId) || null,
    [requests, selectedId]
  );

  const renderTypeBadge = (type: OrgType) => {
    switch (type) {
      case "Government Department":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E8FF] px-2.5 py-1 text-[11px] font-semibold text-[#7E22CE]">
            <Building2 className="h-3 w-3" /> Government
          </span>
        );
      case "NGO":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE4E6] px-2.5 py-1 text-[11px] font-semibold text-[#BE123C]">
            <Handshake className="h-3 w-3" /> NGO
          </span>
        );
      case "Educational Institution":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
            <GraduationCap className="h-3 w-3" /> Institution
          </span>
        );
      case "Healthcare Organization":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
            <HeartPulse className="h-3 w-3" /> Healthcare
          </span>
        );
      case "Company / Manufacturer":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
            <Factory className="h-3 w-3" /> Manufacturer
          </span>
        );
      case "Warehouse":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0E7FF] px-2.5 py-1 text-[11px] font-semibold text-[#4338CA]">
            <Warehouse className="h-3 w-3" /> Warehouse
          </span>
        );
      case "Logistic Partner":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-2.5 py-1 text-[11px] font-semibold text-[#0F766E]">
            <Truck className="h-3 w-3" /> Logistics
          </span>
        );
    }
  };

  const renderStatusBadge = (status: OrgStatus) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      case "under_review":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
            <RefreshCw className="h-3 w-3" /> Under Review
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
            <CheckCircle2 className="h-3 w-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]">
            <XCircle className="h-3 w-3" /> Rejected
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-extrabold tracking-tight text-[#25153A]">
              Approval & Verification
            </h2>
            <p className="mt-1 text-[13px] font-medium text-[#4C3E61]">
              Review and manage organization registrations, user accounts, and
              other approval requests in real time.
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-2xl bg-white/60 px-4 py-2.5 text-[#7E22CE] sm:flex">
            <ClipboardCheck className="h-6 w-6" />
            <span className="text-[12px] font-semibold">Live Supabase Sync</span>
          </div>
        </div>
      </section>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-6 border-b border-[#EAE0F2] px-1">
        {[
          { id: "organization", label: "Organization Requests", icon: Building2 },
          { id: "user", label: "User Requests", icon: Users },
          { id: "role", label: "Role Requests", icon: ShieldCheck },
          { id: "other", label: "Other Requests", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as "organization" | "user" | "role" | "other")
              }
              className={`inline-flex items-center gap-2 border-b-2 pb-3 text-[13px] font-semibold transition-colors ${
                active
                  ? "border-[#7E22CE] text-[#5A155D]"
                  : "border-transparent text-[#6E6182] hover:text-[#3C2B54]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab !== "organization" ? (
        <div className="rounded-2xl border border-[#EFE9F5] bg-white p-10 text-center">
          <p className="text-[15px] font-bold text-[#1E1633]">
            No {activeTab} requests yet
          </p>
          <p className="mt-1 text-[13px] text-[#6E6182]">
            Switch to Organization Requests to review live registrations from
            Supabase.
          </p>
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#E7DCFF] bg-[#F3EEFF] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7DBFF] text-[#7C3AED]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#1A132B]">
                  {counts.total}
                </p>
                <p className="text-[12px] font-medium text-[#5E5272]">
                  Total Requests
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#FDE8CE] bg-[#FFF6EB] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDE6C4] text-[#D97706]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#1A132B]">
                  {counts.pending}
                </p>
                <p className="text-[12px] font-medium text-[#5E5272]">
                  Pending
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#D5F2DF] bg-[#ECF9F0] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1F5DD] text-[#16A34A]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#1A132B]">
                  {counts.approved}
                </p>
                <p className="text-[12px] font-medium text-[#5E5272]">
                  Approved
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#FCDCE7] bg-[#FFF0F5] p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE0EB] text-[#DC2626]">
                <XCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[22px] font-extrabold text-[#1A132B]">
                  {counts.rejected}
                </p>
                <p className="text-[12px] font-medium text-[#5E5272]">
                  Rejected
                </p>
              </div>
            </div>
          </div>

          {/* Main Table + Right Request Details Drawer */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Left Table Card */}
            <div
              className={`rounded-2xl border border-[#EFE9F5] bg-white p-4 shadow-xs ${
                selectedOrg ? "xl:col-span-8" : "xl:col-span-12"
              }`}
            >
              {/* Filter Bar */}
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7C718D]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by organization name, registration ID..."
                    className="h-9 w-full rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] pr-3 pl-9 text-[12.5px] focus:border-[#7E22CE] focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-9 rounded-xl border border-[#E5DAF0] bg-white px-3 text-[12.5px] font-medium text-[#3C2B54] focus:outline-none"
                >
                  <option value="all">All Types</option>
                  <option value="Government Department">Government</option>
                  <option value="NGO">NGO</option>
                  <option value="Educational Institution">Institution</option>
                  <option value="Healthcare Organization">Healthcare</option>
                  <option value="Company / Manufacturer">Company / Manufacturer</option>
                  <option value="Warehouse">Warehouse</option>
                  <option value="Logistic Partner">Logistic Partner</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-xl border border-[#E5DAF0] bg-white px-3 text-[12.5px] font-medium text-[#3C2B54] focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

                <button
                  type="button"
                  onClick={fetchRequests}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5DAF0] bg-white px-3 text-[12px] font-semibold text-[#5A155D] hover:bg-[#FAF5FF]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Refresh</span>
                </button>
              </div>

              {/* Table or Blank State */}
              {loading ? (
                <div className="py-12 text-center text-[13px] text-[#7C718D]">
                  Loading organization requests from Supabase...
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E5DAF0] bg-[#FAF8FC] py-14 text-center">
                  <p className="text-[14.5px] font-bold text-[#25153A]">
                    No organization requests found
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#6E6182]">
                    When an organization submits a registration, it will appear
                    here in real time.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[#EFE7F5] text-[11.5px] font-semibold text-[#6E6182]">
                        <th className="py-2.5 pr-3">Request ID</th>
                        <th className="py-2.5 pr-3">Organization Name</th>
                        <th className="py-2.5 pr-3">Type</th>
                        <th className="py-2.5 pr-3">Location</th>
                        <th className="py-2.5 pr-3">Submitted On</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EEF9]">
                      {filteredRequests.map((req) => {
                        const isSelected = selectedOrg?.id === req.id;
                        return (
                          <tr
                            key={req.id}
                            onClick={() => setSelectedId(req.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? "bg-[#FAF4FF]"
                                : "hover:bg-[#FCF9FE]"
                            }`}
                          >
                            <td className="py-3 pr-3 font-semibold text-[#3C2B54]">
                              {req.application_id}
                            </td>
                            <td className="py-3 pr-3 font-bold text-[#1E1633]">
                              {req.org_name}
                            </td>
                            <td className="py-3 pr-3">
                              {renderTypeBadge(req.org_type)}
                            </td>
                            <td className="py-3 pr-3 text-[#5E5272]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#8A7D9E]" />
                                {req.district}, {req.state}
                              </span>
                            </td>
                            <td className="py-3 pr-3 text-[#5E5272]">
                              {new Date(req.created_at).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </td>
                            <td className="py-3 pr-3">
                              {renderStatusBadge(req.status)}
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedId(req.id);
                                }}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5E5272] hover:bg-[#EFE2F7] hover:text-[#5A155D]"
                                aria-label="View details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right Request Details Panel */}
            {selectedOrg && (
              <aside className="rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-xs xl:col-span-4">
                <div className="flex items-center justify-between border-b border-[#F2ECF7] pb-3">
                  <h3 className="text-[15px] font-bold text-[#1E1633]">
                    Request Details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="rounded-lg p-1 text-[#7C718D] hover:bg-[#F5EEF9]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Org Summary Header */}
                <div className="mt-4 flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-[14.5px] font-extrabold text-[#1E1633]">
                      {selectedOrg.org_name}
                    </h4>
                    <p className="text-[12px] font-medium text-[#7C718D]">
                      {selectedOrg.application_id}
                    </p>
                  </div>
                  {renderStatusBadge(selectedOrg.status)}
                </div>

                {/* Detail Sub-tabs */}
                <div className="mt-4 flex gap-4 border-b border-[#F2ECF7] text-[12.5px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setDetailTab("info")}
                    className={`border-b-2 pb-2 ${
                      detailTab === "info"
                        ? "border-[#7E22CE] text-[#5A155D]"
                        : "border-transparent text-[#7C718D]"
                    }`}
                  >
                    Organization Info
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("docs")}
                    className={`border-b-2 pb-2 ${
                      detailTab === "docs"
                        ? "border-[#7E22CE] text-[#5A155D]"
                        : "border-transparent text-[#7C718D]"
                    }`}
                  >
                    Payment & Plan
                  </button>
                </div>

                {detailTab === "info" ? (
                  <dl className="mt-4 space-y-2.5 text-[12.5px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Organization Type</dt>
                      <dd className="text-right font-semibold text-[#1E1633]">
                        {selectedOrg.org_type}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Registration No.</dt>
                      <dd className="text-right font-semibold text-[#1E1633]">
                        {selectedOrg.registration_no}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Contact Person</dt>
                      <dd className="text-right font-semibold text-[#1E1633]">
                        {selectedOrg.contact_person}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Email</dt>
                      <dd className="text-right font-semibold text-[#1E1633]">
                        {selectedOrg.email}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Phone</dt>
                      <dd className="text-right font-semibold text-[#1E1633]">
                        {selectedOrg.phone}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Address</dt>
                      <dd className="max-w-[60%] text-right font-semibold text-[#1E1633]">
                        {selectedOrg.address}, {selectedOrg.district},{" "}
                        {selectedOrg.state}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Working Area</dt>
                      <dd className="max-w-[60%] text-right font-semibold text-[#1E1633]">
                        {selectedOrg.focus_areas?.join(", ") || "General"}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <dl className="mt-4 space-y-2.5 text-[12.5px]">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Payment Status</dt>
                      <dd className="font-bold uppercase text-[#1E1633]">
                        {selectedOrg.payment_status}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Selected Plan</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {selectedOrg.selected_plan || "Not selected yet"}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#7C718D]">Amount Paid</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {selectedOrg.amount_paid
                          ? `₹${selectedOrg.amount_paid}`
                          : "—"}
                      </dd>
                    </div>
                  </dl>
                )}

                {/* Approve / Reject Actions */}
                <div className="mt-6 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={
                      updatingId === selectedOrg.id ||
                      selectedOrg.status === "approved"
                    }
                    onClick={() =>
                      handleStatusChange(selectedOrg.id, "approved")
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] py-2.5 text-[13px] font-bold text-[#15803D] transition-colors hover:bg-[#BBF7D0] disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {selectedOrg.status === "approved" ? "Approved" : "Approve"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      updatingId === selectedOrg.id ||
                      selectedOrg.status === "rejected"
                    }
                    onClick={() =>
                      handleStatusChange(selectedOrg.id, "rejected")
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] py-2.5 text-[13px] font-bold text-[#B91C1C] transition-colors hover:bg-[#FECACA] disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>
                      {selectedOrg.status === "rejected" ? "Rejected" : "Reject"}
                    </span>
                  </button>
                </div>
              </aside>
            )}
          </div>
        </>
      )}
    </div>
  );
}

