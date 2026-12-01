import React from "react";
import {
  Box,
  Building2,
  Landmark,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import type { KpiStat, KpiTone } from "@/types/dashboard";

interface KpiGridProps {
  stats: KpiStat[];
}

const TONE_STYLES: Record<
  KpiTone,
  { card: string; iconBg: string; iconColor: string }
> = {
  purple: {
    card: "bg-[#F3EEFF] border-[#E7DCFF]",
    iconBg: "bg-[#E7DBFF]",
    iconColor: "text-[#7C3AED]",
  },
  blue: {
    card: "bg-[#ECF4FF] border-[#DCEBFF]",
    iconBg: "bg-[#DBEAFE]",
    iconColor: "text-[#2563EB]",
  },
  amber: {
    card: "bg-[#FFF6EB] border-[#FDE8CE]",
    iconBg: "bg-[#FDE6C4]",
    iconColor: "text-[#B45309]",
  },
  green: {
    card: "bg-[#ECF9F0] border-[#D5F2DF]",
    iconBg: "bg-[#D1F5DD]",
    iconColor: "text-[#16A34A]",
  },
  rose: {
    card: "bg-[#FFF0F5] border-[#FCDCE7]",
    iconBg: "bg-[#FCE0EB]",
    iconColor: "text-[#DB2777]",
  },
  violet: {
    card: "bg-[#F6EEFF] border-[#EAD9FF]",
    iconBg: "bg-[#E9D5FF]",
    iconColor: "text-[#9333EA]",
  },
};

function renderKpiIcon(icon: KpiStat["icon"], className: string) {
  switch (icon) {
    case "users":
      return <Users className={className} strokeWidth={2.1} />;
    case "organizations":
      return <Building2 className={className} strokeWidth={2.1} />;
    case "institutions":
      return <Landmark className={className} strokeWidth={2.1} />;
    case "products":
      return <Box className={className} strokeWidth={2.1} />;
    case "programs":
      return <Target className={className} strokeWidth={2.1} />;
    case "completion":
      return <ShieldCheck className={className} strokeWidth={2.1} />;
  }
}

export function KpiGrid({ stats }: KpiGridProps) {
  return (
    <section
      aria-label="Key Platform Metrics"
      className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6"
    >
      {stats.map((stat) => {
        const style = TONE_STYLES[stat.tone];
        return (
          <div
            key={stat.id}
            className={`rounded-2xl border p-4 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm ${style.card}`}
          >
            <div
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${style.iconBg}`}
            >
              {renderKpiIcon(stat.icon, `h-[18px] w-[18px] ${style.iconColor}`)}
            </div>

            <div className="mt-3">
              <p className="text-[22px] font-extrabold tracking-tight text-[#1A132B] sm:text-[23px]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[12px] font-medium text-[#5E5272]">
                {stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

