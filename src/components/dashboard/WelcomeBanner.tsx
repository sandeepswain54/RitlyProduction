import React from "react";

export function WelcomeBanner() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#F0E1F4] bg-gradient-to-r from-[#EFE2FA] via-[#F7E3F3] to-[#FAD7E8] shadow-[0_2px_12px_-4px_rgba(124,58,237,0.08)]">
      {/* Right-side flatlay background image */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-[62%] md:w-[52%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/welcome-banner-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-right opacity-90"
        />
        {/* Smooth left fade into banner gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#EFE2FA] via-[#F5E3F4]/70 to-transparent" />
      </div>

      {/* Text Content */}
      <div className="relative z-10 max-w-2xl px-6 py-6 sm:px-7 sm:py-7">
        <h2 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-[#25153A] sm:text-[25px]">
          <span>Welcome back, Super Admin</span>
          <span aria-hidden="true" className="text-[24px]">
            👋
          </span>
        </h2>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#4C3E61] sm:text-[13.5px]">
          Manage the entire RitlyProduction platform — organizations, users,
          approvals, system settings, and overall performance.
        </p>
      </div>
    </section>
  );
}

