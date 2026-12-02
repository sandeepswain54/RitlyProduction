"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Factory,
  HeartHandshake,
  Landmark,
  Mail,
  Phone,
  Send,
  Stethoscope,
  Truck,
  Warehouse,
} from "lucide-react";

const STAKEHOLDERS = [
  {
    id: "govt",
    label: "Government",
    icon: Landmark,
    title: "Government Department Command Portal",
    desc: "Plan state & district procurement, issue contracts, monitor warehouse stock, and dispatch District, Field & Inspection Officers via mobile.",
    points: ["District, Field & Inspection mobile roles", "Real-time shortage & inspection photo evidence", "State-wide coverage & fulfillment analytics"],
  },
  {
    id: "company",
    label: "Company",
    icon: Factory,
    title: "Manufacturer & Quality Portal",
    desc: "Manage product catalogues, manufacturing units, batch production, QC lab approvals, and dispatch directly to warehouses.",
    points: ["Production Operator, QC Inspector & Dispatch mobile roles", "Product-specific QC test templates", "Batch traceability & atomic stock deduction"],
  },
  {
    id: "institution",
    label: "Institution",
    icon: Building2,
    title: "Educational Institution & Hostel Portal",
    desc: "Track incoming menstrual product supplies, allocate stock to hostels, record aggregate student distributions, and log awareness camps.",
    points: ["Coordinator, Hostel Warden & Distribution Staff mobile roles", "No student login required for distributions", "Privacy-safe aggregate coverage reporting"],
  },
  {
    id: "warehouse",
    label: "Warehouse",
    icon: Warehouse,
    title: "Regional & District Warehouse Portal",
    desc: "Verify inward company dispatches with GRNs, manage rack & bin locations, monitor expiry, pick/pack orders, and hand over to logistics.",
    points: ["Receiving, Inventory, Picker/Packer & Dispatch mobile roles", "Mandatory GRN before stock enters inventory", "Cycle counts & audit-logged stock adjustments"],
  },
  {
    id: "logistics",
    label: "Logistics",
    icon: Truck,
    title: "Logistic Partner & Fleet Portal",
    desc: "Assign vehicles and drivers, track live shipment polylines & distances, update transit status, and capture Proof of Delivery.",
    points: ["Driver, Delivery Agent & Fleet Supervisor mobile roles", "Interactive route & distance polyline map", "Photo & recipient signature delivery confirmation"],
  },
  {
    id: "ngo",
    label: "NGO & Health",
    icon: HeartHandshake,
    title: "NGOs & Healthcare Organizations",
    desc: "Coordinate community outreach, menstrual health workshops, and PHC/CHC distribution programs with verified impact reports.",
    points: ["Supply requests & camp tracking", "Beneficiary reach analytics", "Public awareness & multilingual education"],
  },
];

const FAQS = [
  {
    q: "How fast can a new organization get verified and onboarded?",
    a: "Registration takes under 3 minutes. Once submitted, Super Admin verifies your organization details and unlocks your dedicated portal immediately.",
  },
  {
    q: "How do employees get access to the RitlyProduction Mobile App?",
    a: "Organization Admins create employee accounts under Employees & Staff in their web dashboard. Employees simply select their organization and sign in on mobile.",
  },
  {
    q: "Do students or public users need to log in for Menstrual Health Learning & Games?",
    a: "No! The Learn & Play games, 3D Reusable Pad care guide, and Live AI Companion (Riya) work without any login in English, Hindi, and Odia.",
  },
];

export function StakeholderExplorerSection() {
  const [activeId, setActiveId] = useState("govt");
  const current = STAKEHOLDERS.find((s) => s.id === activeId) || STAKEHOLDERS[0];
  const ActiveIcon = current.icon;

  return (
    <section id="portals" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex rounded-full bg-[#FCE7F3] px-4 py-1 text-[12px] font-semibold text-[#BE185D]">
          Role-Based Portals & Mobile Apps
        </span>
        <h2 className="mt-3 text-[26px] font-extrabold tracking-tight text-[#25153A] sm:text-[32px]">
          Built for Every Stakeholder in the Supply Chain
        </h2>
      </div>

      {/* Interactive Tab Strip */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {STAKEHOLDERS.map((s) => {
          const Icon = s.icon;
          const active = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                active
                  ? "bg-gradient-to-r from-[#5A155D] to-[#9333EA] text-white shadow-md scale-[1.03]"
                  : "border border-[#E6DAF2] bg-white text-[#463A59] hover:border-[#A855F7] hover:bg-[#FAF5FF]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Detail Panel */}
      <div
        key={current.id}
        className="mt-6 grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#EAE0F4] bg-white p-6 shadow-[0_12px_36px_-14px_rgba(90,21,93,0.16)] sm:p-8 lg:grid-cols-12 animate-fade-up"
      >
        <div className="lg:col-span-7">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3E8FF] text-[#7E22CE]">
            <ActiveIcon className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-[22px] font-extrabold text-[#25153A]">{current.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-[#584A6D]">{current.desc}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#9333EA] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
            >
              <span>Register as {current.label}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/signin"
              className="rounded-xl border border-[#DFD2EC] px-5 py-2.5 text-[13px] font-semibold text-[#3C2B54] transition-colors hover:bg-[#FAF5FF]"
            >
              Sign In
            </Link>
          </div>
        </div>
        <div className="space-y-3 rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] p-5 lg:col-span-5">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#7E22CE]">
            Key Capabilities
          </p>
          {current.points.map((pt) => (
            <div key={pt} className="flex items-start gap-2.5 text-[13.5px] font-medium text-[#2E2042]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
              <span>{pt}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InteractiveResourcesAndContact() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <section id="resources" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Interactive FAQ / Resources */}
        <div className="rounded-3xl border border-[#EFE9F5] bg-white p-6 shadow-xs">
          <h3 className="text-[19px] font-extrabold text-[#1E1633]">
            Resources & Quick Answers
          </h3>
          <p className="mt-1 text-[13px] text-[#5C4E70]">
            Click a question to view onboarding and mobile access details.
          </p>
          <div className="mt-4 space-y-2.5">
            {FAQS.map((f, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={f.q}
                  className="overflow-hidden rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[13.5px] font-bold text-[#25153A]"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#7E22CE] transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-[#EFE7F5] bg-white px-4 py-3 text-[13px] leading-relaxed text-[#584A6D]">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex flex-wrap gap-4">
            <Link href="/register" className="text-[13px] font-bold text-[#7E22CE] hover:underline">
              Start Registration →
            </Link>
            <Link href="/signin" className="text-[13px] font-bold text-[#4B3F60] hover:underline">
              Organization Sign In →
            </Link>
          </div>
        </div>

        {/* Interactive Contact Support */}
        <div id="contact" className="rounded-3xl border border-[#EFE9F5] bg-white p-6 shadow-xs">
          <h3 className="text-[19px] font-extrabold text-[#1E1633]">Contact Support</h3>
          <p className="mt-1 text-[13px] text-[#5C4E70]">
            Need help with verification, nodal onboarding, or mobile setup? Send us a message.
          </p>

          <div className="mt-3 flex flex-wrap gap-4 text-[12.5px] font-semibold text-[#3C2B54]">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-[#7E22CE]" /> support@ritlyproduction.org
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4 text-[#EC4899]" /> +91 674-239-0142
            </span>
          </div>

          {sent ? (
            <div className="mt-5 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-[13px] font-semibold text-[#15803D]">
              Thank you! Your inquiry has been received by the RitlyProduction Nodal Support Team.
            </div>
          ) : (
            <form onSubmit={handleInquiry} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] px-3.5 py-2 text-[13px] outline-none focus:border-[#7E22CE]"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Official Email"
                  className="rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] px-3.5 py-2 text-[13px] outline-none focus:border-[#7E22CE]"
                />
              </div>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our support team assist your organization?"
                className="w-full rounded-xl border border-[#E5DAF0] bg-[#FAF8FC] px-3.5 py-2 text-[13px] outline-none focus:border-[#7E22CE]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#EC4899] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <Send className="h-3.5 w-3.5" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// Keep unused icon import clean if needed
export type _Unused = typeof Stethoscope;

