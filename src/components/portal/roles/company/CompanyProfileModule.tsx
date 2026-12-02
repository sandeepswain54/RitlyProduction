"use client";

import React, { useState } from "react";
import { Building2, Factory, Plus, Upload, Users } from "lucide-react";
import type { CompanyPortalData } from "@/hooks/useCompanyPortalData";
import type { CompanyRole } from "@/types/companyPortal";

interface CompanyProfileModuleProps {
  data: CompanyPortalData;
  runAction: (action: string, payload: Record<string, unknown>) => Promise<unknown>;
  uploadFile: (file: File, bucket: string) => Promise<string>;
}

const ROLES: CompanyRole[] = [
  "Company Admin",
  "Production Manager",
  "Inventory Manager",
  "Order Manager",
  "Dispatch Manager",
  "Quality Manager",
  "Finance / Reports Manager",
];

export function CompanyProfileModule({
  data,
  runAction,
  uploadFile,
}: CompanyProfileModuleProps) {
  const company = data.company;
  const [subTab, setSubTab] = useState<"info" | "units" | "users">("info");
  const [busy, setBusy] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const [orgName, setOrgName] = useState(company?.org_name || "");
  const [gstNumber, setGstNumber] = useState(
    (company as unknown as { gst_number?: string })?.gst_number || ""
  );
  const [website, setWebsite] = useState(
    (company as unknown as { website?: string })?.website || ""
  );
  const [address, setAddress] = useState(company?.address || "");
  const [phone, setPhone] = useState(company?.phone || "");
  const [logoUrl, setLogoUrl] = useState(
    (company as unknown as { logo_url?: string })?.logo_url || ""
  );

  // Unit form
  const [unitName, setUnitName] = useState("");
  const [unitAddress, setUnitAddress] = useState("");
  const [unitCap, setUnitCap] = useState("100000");

  // User form
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState<CompanyRole>("Production Manager");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSavedMsg("");
    try {
      await runAction("update_company_profile", {
        org_name: orgName,
        gst_number: gstNumber,
        website,
        address,
        state: company?.state || "Odisha",
        district: company?.district || "Bhubaneswar",
        phone,
        logo_url: logoUrl,
      });
      setSavedMsg("Company profile saved to Supabase.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_manufacturing_unit", {
        unit_name: unitName,
        unit_address: unitAddress,
        capacity_per_month: Number(unitCap),
      });
      setUnitName("");
      setUnitAddress("");
    } finally {
      setBusy(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await runAction("add_company_user", {
        full_name: userName,
        email: userEmail,
        role: userRole,
      });
      setUserName("");
      setUserEmail("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "info", label: "Company Information", icon: Building2 },
          { id: "units", label: "Manufacturing Units", icon: Factory },
          { id: "users", label: "Users & Role Permissions", icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as "info" | "units" | "users")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12.5px] font-semibold ${
                subTab === t.id
                  ? "bg-gradient-to-r from-[#5A155D] to-[#8C2890] text-white"
                  : "border border-[#E2D6EE] bg-white text-[#3C2B54]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "info" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[#EFE9F5] bg-white p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-[16px] font-bold text-[#1E1633]">
            Company Information & Branding
          </h3>
          {savedMsg && (
            <div className="rounded-xl bg-[#ECFDF3] px-3 py-2 text-[12.5px] font-semibold text-[#15803D]">
              {savedMsg}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold">Company Name</label>
              <input value={orgName} onChange={(e) => setOrgName(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold">GST Number</label>
              <input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} placeholder="21AABCU9603R1ZM" className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold">Website</label>
              <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11.5px] font-semibold">Registered Address</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className="h-10 w-full rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E2D6EE] px-3 py-2 text-[12px] font-semibold text-[#5A155D]">
                <Upload className="h-4 w-4" />
                <span>{logoUrl ? "Company Logo Uploaded ✓" : "Upload Company Logo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setLogoUrl(await uploadFile(f, "company-documents"));
                  }}
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#7E22CE] px-5 py-2.5 text-[13px] font-semibold text-white"
          >
            Save Company Profile
          </button>
        </form>
      )}

      {subTab === "units" && (
        <div className="space-y-4">
          <form onSubmit={handleAddUnit} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">+ Add Manufacturing Unit</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required value={unitName} onChange={(e) => setUnitName(e.target.value)} placeholder="Unit Name (e.g., Odisha Unit 01)" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required value={unitAddress} onChange={(e) => setUnitAddress(e.target.value)} placeholder="Unit Address" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input type="number" value={unitCap} onChange={(e) => setUnitCap(e.target.value)} placeholder="Monthly Capacity" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
            </div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Add Unit
            </button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {data.units.map((u) => (
              <div key={u.id} className="rounded-2xl border border-[#EFE9F5] bg-white p-4">
                <p className="font-bold text-[#1E1633]">{u.unit_name}</p>
                <p className="text-[12px] text-[#6E6182]">{u.unit_address}</p>
                <p className="mt-1 text-[12px] font-semibold text-[#7E22CE]">
                  Capacity: {u.capacity_per_month.toLocaleString("en-IN")} pkts/mo
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "users" && (
        <div className="space-y-4">
          <form onSubmit={handleAddUser} className="rounded-2xl border border-[#EFE9F5] bg-white p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#1E1633]">+ Add Company User & Assign Role</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input required value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Full Name" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <input required type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} placeholder="Email Address" className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]" />
              <select value={userRole} onChange={(e) => setUserRole(e.target.value as CompanyRole)} className="h-10 rounded-xl border border-[#E2D6EE] px-3 text-[12.5px]">
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2 text-[12.5px] font-semibold text-white">
              <Plus className="h-4 w-4" /> Add User
            </button>
          </form>

          <div className="rounded-2xl border border-[#EFE9F5] bg-white p-5">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#EFE7F5] text-[#6E6182]">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4EEF9]">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-bold">{u.full_name}</td>
                    <td className="py-2.5 pr-3">{u.email}</td>
                    <td className="py-2.5 pr-3">{u.role}</td>
                    <td className="py-2.5 pr-3">{u.is_active ? "Active" : "Inactive"}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          runAction("toggle_company_user", { id: u.id, is_active: !u.is_active })
                        }
                        className="rounded-lg border border-[#E2D6EE] px-2.5 py-1 text-[11px] font-semibold text-[#5A155D]"
                      >
                        {u.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

