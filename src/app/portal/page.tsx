"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BodyDashboard } from "@/components/portal/BodyDashboards";
import {
  ORG_PLANS_BY_TYPE,
  type OrganizationRecord,
} from "@/types/organization";

function PortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [org, setOrg] = useState<OrganizationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [payingPlanId, setPayingPlanId] = useState<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(
    () =>
      searchParams.get("payment") === "success" &&
      Boolean(searchParams.get("session_id"))
  );
  const [error, setError] = useState("");

  const fetchOrg = async () => {
    try {
      const res = await fetch("/api/org/me");
      if (res.status === 401) {
        router.push("/signin");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setOrg(data.organization);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const paymentResult = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (paymentResult === "success" && sessionId) {
      fetch("/api/stripe/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
        .then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            setOrg(data.organization);
            router.replace("/portal");
          } else {
            const errData = await res.json();
            setError(errData.error || "Could not verify payment.");
          }
        })
        .finally(() => {
          setVerifyingPayment(false);
          setLoading(false);
        });
    } else {
      fetchOrg();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Real-time listener: when Super Admin approves, automatically switch from Under Review to Payment Dashboard!
  useEffect(() => {
    if (!org?.id) return;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel(`org-status-${org.id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "organizations",
            filter: `id=eq.${org.id}`,
          },
          (payload) => {
            const updated = payload.new as OrganizationRecord;
            setOrg((prev) => (prev ? { ...prev, ...updated } : updated));
          }
        )
        .subscribe();
    } catch {
      // ignore if realtime unavailable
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
  }, [org?.id]);

  const handleSignOut = () => {
    void fetch("/api/auth/signout", { method: "POST", keepalive: true });
    router.replace("/signin");
  };

  const handleSelectPlanAndPay = async (planId: string) => {
    setPayingPlanId(planId);
    setError("");
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Failed to start Stripe Checkout.");
        setPayingPlanId(null);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Network error while connecting to Stripe.");
      setPayingPlanId(null);
    }
  };

  if (loading || verifyingPayment) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC] text-[#5A155D]">
        <div className="flex items-center gap-2.5 text-[14px] font-semibold">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>
            {verifyingPayment
              ? "Verifying your Stripe payment..."
              : "Loading your organization portal..."}
          </span>
        </div>
      </div>
    );
  }

  if (!org) {
    return null;
  }

  // 1. APPROVED & PAID -> Dedicated Body Dashboard (Govt / NGO / Institution / Healthcare)
  if (org.status === "approved" && org.payment_status === "paid") {
    return <BodyDashboard org={org} onSignOut={handleSignOut} />;
  }

  // 2. APPROVED & UNPAID -> Stripe Plan & Payment Dashboard
  if (org.status === "approved" && org.payment_status !== "paid") {
    const plans = ORG_PLANS_BY_TYPE[org.org_type] || [];

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FAF7FC] to-[#F2E8F8] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          {/* Top Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE2F5] bg-white px-5 py-3.5 shadow-xs">
            <div>
              <p className="text-[15px] font-bold text-[#1E1633]">
                {org.org_name}
              </p>
              <p className="text-[12px] text-[#6E6182]">
                {org.org_type} • App ID: {org.application_id}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD2EC] px-3.5 py-2 text-[12.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Approval Banner */}
          <div className="mb-7 rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-5 text-[#14532D]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#16A34A]" />
              <div>
                <h1 className="text-[19px] font-extrabold">
                  Application Approved! Complete Your Plan Activation
                </h1>
                <p className="mt-1 text-[13.5px] text-[#166534]">
                  Super Admin has verified <strong>{org.org_name}</strong>.
                  Select a module plan tailored for{" "}
                  <strong>{org.org_type}</strong> below and complete payment
                  via <strong>Stripe (Test Mode)</strong> to unlock your
                  dashboard.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Plan Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-xs transition-all ${
                  plan.recommended
                    ? "border-[#7E22CE] ring-2 ring-[#7E22CE]/20"
                    : "border-[#E9E0F2]"
                }`}
              >
                {plan.recommended && (
                  <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#5A155D] to-[#8C2890] px-3 py-1 text-[11px] font-bold text-white">
                    <Sparkles className="h-3 w-3" /> Recommended
                  </span>
                )}

                <div>
                  <h2 className="text-[17px] font-extrabold text-[#1E1633]">
                    {plan.name}
                  </h2>
                  <p className="mt-1 text-[12.5px] text-[#645778]">
                    {plan.description}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-[28px] font-extrabold text-[#5A155D]">
                      {plan.priceLabel}
                    </span>
                    <span className="text-[12.5px] text-[#7C718D]">
                      {plan.billingCycle}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-[12.5px] text-[#3C2B54]">
                    {plan.modules.map((mod) => (
                      <li key={mod} className="flex items-start gap-2">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={payingPlanId !== null}
                  onClick={() => handleSelectPlanAndPay(plan.id)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5A155D] via-[#701D75] to-[#8C2890] py-3 text-[13.5px] font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                >
                  <CreditCard className="h-4 w-4" />
                  <span>
                    {payingPlanId === plan.id
                      ? "Redirecting to Stripe..."
                      : "Pay with Stripe (Test Mode)"}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. PENDING / UNDER REVIEW / REJECTED -> Status Screen
  const isRejected = org.status === "rejected";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#FAF7FC] to-[#F3EAF8] px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-[#EDE2F5] bg-white p-8 text-center shadow-[0_12px_36px_-12px_rgba(90,21,93,0.14)]">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            isRejected
              ? "bg-[#FEE2E2] text-[#DC2626]"
              : "bg-[#FEF3C7] text-[#D97706]"
          }`}
        >
          {isRejected ? (
            <XCircle className="h-9 w-9" />
          ) : (
            <Clock className="h-9 w-9" />
          )}
        </div>

        <h1 className="mt-5 text-[23px] font-extrabold text-[#25153A]">
          {isRejected
            ? "Application Not Approved"
            : "Application Under Review"}
        </h1>

        <p className="mt-2 text-[13.5px] leading-relaxed text-[#5E5272]">
          {isRejected
            ? "Your organization registration was rejected by the Super Admin. Please contact support@ritlyproduction.org for details."
            : "Your registration is currently pending Super Admin verification. Once approved, your Stripe Payment & Module Dashboard will appear here automatically."}
        </p>

        <div className="mt-6 rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] p-4 text-left">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#7E22CE]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7C718D]">
                  Application ID
                </p>
                <p className="text-[14px] font-bold text-[#1E1633]">
                  {org.application_id}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                isRejected
                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                  : "bg-[#FEF3C7] text-[#B45309]"
              }`}
            >
              {isRejected ? "Rejected" : "Under Review"}
            </span>
          </div>

          <div className="mt-3 border-t border-[#EFE7F5] pt-3 text-[12.5px] text-[#4C3E61]">
            <p>
              <strong>Organization:</strong> {org.org_name}
            </p>
            <p>
              <strong>Body Type:</strong> {org.org_type}
            </p>
            <p>
              <strong>Email:</strong> {org.email}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={fetchOrg}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#5A155D] to-[#8C2890] py-2.5 text-[13.5px] font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Check Status</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DFD2EC] bg-white py-2.5 text-[13.5px] font-semibold text-[#3C2B54] hover:bg-[#FAF5FF]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="mt-4">
          <Link
            href="/"
            className="text-[12.5px] font-medium text-[#7E22CE] hover:underline"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC] text-[14px] font-semibold text-[#5A155D]">
          Loading organization portal...
        </div>
      }
    >
      <PortalContent />
    </Suspense>
  );
}
