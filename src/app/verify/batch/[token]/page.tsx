import React, { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

async function BatchVerifyContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: batch } = await supabase
    .from("batches")
    .select(
      "id, batch_no, product_name, mfg_date, expiry_date, quality_status, qr_status, unit_location, company_id"
    )
    .or(`qr_token.eq.${token},batch_no.eq.${token}`)
    .maybeSingle();

  let manufacturerName = "Verified RitlyProduction Manufacturer";
  let manufacturerState = "";
  if (batch?.company_id) {
    const { data: org } = await supabase
      .from("organizations")
      .select("org_name, state")
      .eq("id", batch.company_id)
      .maybeSingle();
    if (org) {
      manufacturerName = org.org_name;
      manufacturerState = org.state;
    }
  }

  const isExpired =
    batch?.expiry_date && new Date(batch.expiry_date) <= new Date();
  const isRejected =
    batch?.quality_status === "Rejected" || batch?.qr_status === "Revoked";

  if (!batch) {
    return (
      <div className="py-10 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-[#DC2626]" />
        <h1 className="mt-3 text-lg font-extrabold text-[#1E1633]">
          Unrecognized Batch QR
        </h1>
        <p className="mt-1 text-[13px] text-[#6E6182]">
          No registered production batch matches this QR code.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      <div
        className={`flex items-center gap-3 rounded-2xl border p-4 ${
          isRejected || isExpired
            ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
            : "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
        }`}
      >
        {isRejected || isExpired ? (
          <ShieldAlert className="h-7 w-7 shrink-0" />
        ) : (
          <CheckCircle2 className="h-7 w-7 shrink-0" />
        )}
        <div>
          <p className="text-[14px] font-extrabold">
            {isRejected
              ? "Rejected / Revoked Batch"
              : isExpired
              ? "Batch Expired"
              : "Authentic & Verified Batch"}
          </p>
          <p className="text-[12px] opacity-90">
            Quality Status: {batch.quality_status}
          </p>
        </div>
      </div>

      <dl className="divide-y divide-[#F4EEF9] rounded-2xl border border-[#EFE7F5] bg-[#FAF8FC] px-4 text-[13px]">
        <div className="flex justify-between py-2.5">
          <dt className="text-[#6E6182]">Product</dt>
          <dd className="font-bold">{batch.product_name}</dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#6E6182]">Batch Number</dt>
          <dd className="font-bold text-[#5A155D]">{batch.batch_no}</dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#6E6182]">Manufacturer</dt>
          <dd className="font-semibold text-right">
            {manufacturerName}
            {manufacturerState ? `, ${manufacturerState}` : ""}
          </dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#6E6182]">Mfg. Date</dt>
          <dd className="font-semibold">{batch.mfg_date}</dd>
        </div>
        <div className="flex justify-between py-2.5">
          <dt className="text-[#6E6182]">Expiry Date</dt>
          <dd className="font-semibold">{batch.expiry_date}</dd>
        </div>
      </dl>

      <div className="flex items-center gap-2 rounded-xl bg-[#F3E8FF]/60 p-3 text-[11.5px] text-[#5A155D]">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          Public verification displays product & batch authenticity only.
          Internal supply chain & beneficiary data remain protected.
        </span>
      </div>
    </div>
  );
}

export default function PublicBatchVerifyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#FAF8FC] px-4 py-12 text-[#1E1633]">
      <div className="mx-auto max-w-md rounded-3xl border border-[#E7DCF2] bg-white p-7 shadow-lg">
        <div className="flex items-center justify-between border-b border-[#F3E8FF] pb-4">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ritly-logo.jpg"
              alt="RitlyProduction"
              className="h-8 w-auto rounded-lg"
            />
            <span className="text-[15px] font-extrabold text-[#5A155D]">
              RitlyProduction
            </span>
          </div>
          <span className="rounded-full bg-[#F3E8FF] px-3 py-1 text-[11px] font-bold text-[#7E22CE]">
            Batch Verification
          </span>
        </div>

        <Suspense
          fallback={
            <div className="py-10 text-center text-[13px] font-semibold text-[#6E6182]">
              Verifying batch authenticity...
            </div>
          }
        >
          <BatchVerifyContent params={params} />
        </Suspense>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-[12.5px] font-bold text-[#7E22CE] hover:underline"
          >
            ← Return to RitlyProduction
          </Link>
        </div>
      </div>
    </main>
  );
}
