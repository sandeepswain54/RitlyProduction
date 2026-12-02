"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Factory,
  FileText,
  GraduationCap,
  Handshake,
  HeartPulse,
  Lock,
  Truck,
  Warehouse,
} from "lucide-react";
import { PublicNavbar } from "@/components/public/PublicNavbar";
import type { OrgType } from "@/types/organization";

const ORG_TYPE_CARDS: {
  type: OrgType;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    type: "Government Department",
    subtitle: "State / District / Block level departments",
    icon: Building2,
  },
  {
    type: "NGO",
    subtitle: "Non-governmental organizations working on health, education, or welfare",
    icon: Handshake,
  },
  {
    type: "Educational Institution",
    subtitle: "Schools, colleges, universities, and other educational bodies",
    icon: GraduationCap,
  },
  {
    type: "Healthcare Organization",
    subtitle: "Hospitals, PHCs, CHCs, and healthcare facilities",
    icon: HeartPulse,
  },
  {
    type: "Company / Manufacturer",
    subtitle: "Sanitary product manufacturers, SHG units, and OEM suppliers",
    icon: Factory,
  },
  {
    type: "Warehouse",
    subtitle: "Regional storage hubs, central depots, and distribution centers",
    icon: Warehouse,
  },
  {
    type: "Logistic Partner",
    subtitle: "Fleet operators, 3PL carriers, and last-mile delivery partners",
    icon: Truck,
  },
];

const FOCUS_AREA_OPTIONS = [
  "Menstrual Health",
  "Adolescent Health",
  "Health & Nutrition",
  "Education & Awareness",
  "Product Distribution",
  "Other",
];

export default function RegisterOrganizationPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [orgType, setOrgType] = useState<OrgType>("Government Department");
  const [orgName, setOrgName] = useState("");
  const [orgLevel, setOrgLevel] = useState("State Level");
  const [registrationNo, setRegistrationNo] = useState("");
  const [stateName, setStateName] = useState("Odisha");
  const [district, setDistrict] = useState("Bhubaneswar");
  const [address, setAddress] = useState("");
  const [focusAreas, setFocusAreas] = useState<string[]>([
    "Menstrual Health",
    "Product Distribution",
  ]);
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [applicationId, setApplicationId] = useState("");

  const toggleFocusArea = (area: string) => {
    setFocusAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (
      !orgName.trim() ||
      !registrationNo.trim() ||
      !stateName.trim() ||
      !district.trim() ||
      !address.trim() ||
      !contactPerson.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      setError("Please fill in all required organization and contact fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setStep(3);
  };

  const handleSubmitRegistration = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          org_type: orgType,
          org_name: orgName,
          registration_no: registrationNo,
          org_level: orgLevel,
          state: stateName,
          district,
          address,
          focus_areas: focusAreas,
          contact_person: contactPerson,
          phone,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setSubmitting(false);
        return;
      }
      setApplicationId(data.application_id);
      setStep(4);
    } catch {
      setError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FAF7FC] to-[#F3EAF8] text-[#1E1633]">
      <PublicNavbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {step < 4 ? (
          <div className="rounded-3xl border border-[#EDE2F5] bg-white p-6 shadow-[0_10px_35px_-12px_rgba(90,21,93,0.12)] sm:p-8">
            <div className="mb-6">
              <h1 className="text-[24px] font-extrabold text-[#25153A]">
                Register Your Organization
              </h1>
              <p className="mt-1 text-[13.5px] text-[#615375]">
                Provide your organization and account details to create an
                account on RitlyProduction.
              </p>

              {/* Step Indicator */}
              <div className="mt-5 flex flex-wrap items-center gap-3 text-[12.5px] font-semibold">
                {[
                  { num: 1, label: "Select Type" },
                  { num: 2, label: "Organization Details" },
                  { num: 3, label: "Review & Submit" },
                ].map((s) => {
                  const isDone = step > s.num;
                  const isCurrent = step === s.num;
                  return (
                    <div key={s.num} className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                          isDone
                            ? "bg-[#16A34A] text-white"
                            : isCurrent
                            ? "bg-[#7E22CE] text-white"
                            : "bg-[#F1EAF7] text-[#6B5E7E]"
                        }`}
                      >
                        {isDone ? <Check className="h-3.5 w-3.5" /> : s.num}
                      </span>
                      <span
                        className={
                          isCurrent
                            ? "text-[#5A155D]"
                            : isDone
                            ? "text-[#16A34A]"
                            : "text-[#8A7D9E]"
                        }
                      >
                        {s.label}
                      </span>
                      {s.num < 3 && (
                        <span className="mx-1 h-[1px] w-6 bg-[#E5DAF0]" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                {error}
              </div>
            )}

            {/* STEP 1: Select Organization Type */}
            {step === 1 && (
              <div>
                <h2 className="text-[17px] font-bold text-[#1E1633]">
                  Select Organization Type
                </h2>
                <p className="mt-0.5 text-[13px] text-[#645778]">
                  Choose the category that best describes your organization.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {ORG_TYPE_CARDS.map((card) => {
                    const Icon = card.icon;
                    const selected = orgType === card.type;
                    return (
                      <button
                        key={card.type}
                        type="button"
                        onClick={() => setOrgType(card.type)}
                        className={`relative flex flex-col items-start rounded-2xl border p-5 text-left transition-all ${
                          selected
                            ? "border-[#7E22CE] bg-[#FAF5FF] ring-2 ring-[#7E22CE]/20"
                            : "border-[#E9E0F2] bg-white hover:border-[#C084FC]"
                        }`}
                      >
                        {selected && (
                          <span className="absolute top-4 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#5A155D] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7E22CE]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-3.5 text-[15px] font-bold text-[#1E1633]">
                          {card.type}
                        </h3>
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#645778]">
                          {card.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    <span>Next: Organization Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Details & Account */}
            {step === 2 && (
              <form onSubmit={handleNextFromStep2} className="space-y-6">
                <div className="rounded-2xl border border-[#EFE7F5] bg-[#FCFAFE] p-5">
                  <h2 className="text-[16px] font-bold text-[#25153A]">
                    {orgType} — Registration Details
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Organization / Department Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder={
                          orgType === "Government Department"
                            ? "e.g., Women & Child Development Dept."
                            : orgType === "NGO"
                            ? "e.g., Sakhi Foundation"
                            : orgType === "Educational Institution"
                            ? "e.g., R.D. Women's College"
                            : orgType === "Healthcare Organization"
                            ? "e.g., Capital Hospital"
                            : orgType === "Company / Manufacturer"
                            ? "e.g., Kalinga Hygiene Pvt. Ltd."
                            : orgType === "Warehouse"
                            ? "e.g., Odisha Central MHM Depot"
                            : "e.g., SwiftCare Logistics"
                        }
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Level / Category
                      </label>
                      <select
                        value={orgLevel}
                        onChange={(e) => setOrgLevel(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      >
                        <option>State Level</option>
                        <option>District Level</option>
                        <option>Block / Local Level</option>
                        <option>Autonomous / Private</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Registration / Office Order No. *
                      </label>
                      <input
                        type="text"
                        required
                        value={registrationNo}
                        onChange={(e) => setRegistrationNo(e.target.value)}
                        placeholder="e.g., WCD/2025/0142"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        District *
                      </label>
                      <input
                        type="text"
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Contact Person Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="e.g., Ms. Ananya Das"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Office Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Full street address, PIN code"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-[12px] font-semibold text-[#3C2B54]">
                        Focus Area (Select all that apply)
                      </label>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {FOCUS_AREA_OPTIONS.map((area) => {
                          const checked = focusAreas.includes(area);
                          return (
                            <label
                              key={area}
                              className="flex cursor-pointer items-center gap-2 text-[12.5px] text-[#3C2B54]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleFocusArea(area)}
                                className="h-4 w-4 rounded accent-[#7E22CE]"
                              />
                              <span>{area}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Create Login Account */}
                <div className="rounded-2xl border border-[#EFE7F5] bg-[#FAF6FD] p-5">
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-[#7E22CE]" />
                    <h2 className="text-[15.5px] font-bold text-[#25153A]">
                      Create Login Account
                    </h2>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Official Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="org@example.org"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Create Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showPass ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white pr-9 pl-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass(!showPass)}
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#7C718D]"
                        >
                          {showPass ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <ul className="mt-1.5 space-y-0.5 text-[11px]">
                        <li
                          className={
                            hasMinLen ? "text-[#16A34A]" : "text-[#8A7D9E]"
                          }
                        >
                          ✓ Minimum 8 characters
                        </li>
                        <li
                          className={
                            hasNumber ? "text-[#16A34A]" : "text-[#8A7D9E]"
                          }
                        >
                          ✓ Include a number
                        </li>
                        <li
                          className={
                            hasUpper ? "text-[#16A34A]" : "text-[#8A7D9E]"
                          }
                        >
                          ✓ Include an uppercase letter
                        </li>
                      </ul>
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#3C2B54]">
                        Confirm Password *
                      </label>
                      <input
                        type={showPass ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-10 w-full rounded-xl border border-[#E2D6EE] bg-white px-3.5 text-[13px] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    <span>Next: Review & Submit</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: Review & Submit */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#EFE7F5] bg-[#FCFAFE] p-5">
                  <h2 className="text-[16px] font-bold text-[#25153A]">
                    Review Your Application
                  </h2>
                  <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-[13px] sm:grid-cols-2">
                    <div>
                      <dt className="text-[#7C718D]">Organization Type</dt>
                      <dd className="font-semibold text-[#1E1633]">{orgType}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7C718D]">Organization Name</dt>
                      <dd className="font-semibold text-[#1E1633]">{orgName}</dd>
                    </div>
                    <div>
                      <dt className="text-[#7C718D]">Registration No.</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {registrationNo}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#7C718D]">Location</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {district}, {stateName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#7C718D]">Contact Person</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {contactPerson} ({phone})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#7C718D]">Official Email</dt>
                      <dd className="font-semibold text-[#1E1633]">{email}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[#7C718D]">Working Area</dt>
                      <dd className="font-semibold text-[#1E1633]">
                        {focusAreas.join(", ") || "General"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Edit Details</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitRegistration}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                  >
                    <span>
                      {submitting ? "Submitting..." : "Submit Registration"}
                    </span>
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* STEP 4: Registration Submitted Successfully! */
          <div className="mx-auto max-w-md rounded-3xl border border-[#EDE2F5] bg-white p-8 text-center shadow-[0_12px_36px_-12px_rgba(90,21,93,0.16)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <h1 className="mt-5 text-[23px] font-extrabold text-[#25153A]">
              Registration Submitted Successfully!
            </h1>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#5E5272]">
              Your organization registration has been received and stored. It is
              now awaiting verification by the Super Admin team.
            </p>

            <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] px-4 py-3.5 text-left">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7E22CE]">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#7C718D]">
                    Application ID
                  </p>
                  <p className="text-[14px] font-bold text-[#1E1633]">
                    {applicationId}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-[11.5px] font-semibold text-[#B45309]">
                Under Review
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="flex-1 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] py-2.5 text-[13.5px] font-semibold text-white"
              >
                Go to Home
              </Link>
              <Link
                href="/portal"
                className="flex-1 rounded-xl border border-[#DFD2EC] bg-white py-2.5 text-[13.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
              >
                Track Application
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

