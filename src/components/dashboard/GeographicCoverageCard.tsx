import React from "react";
import { Map } from "lucide-react";
import type { GeographicMetric } from "@/types/dashboard";

interface GeographicCoverageCardProps {
  metrics: GeographicMetric[];
}

export function GeographicCoverageCard({
  metrics,
}: GeographicCoverageCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_10px_-4px_rgba(30,22,51,0.05)]">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F3E8FF] text-[#7E22CE]">
          <Map className="h-3.5 w-3.5" strokeWidth={2.2} />
        </span>
        <h3 className="text-[14.5px] font-bold text-[#1E1633]">
          Geographic Coverage
        </h3>
      </div>

      {/* Map + Metrics */}
      <div className="mt-3 flex flex-1 items-center justify-between gap-4">
        {/* Stylized Odisha District Map */}
        <div className="flex flex-1 items-center justify-center">
          <svg
            viewBox="0 0 220 185"
            className="h-36 w-full max-w-[195px] drop-shadow-sm"
            role="img"
            aria-label="Odisha Geographic Coverage Map"
          >
            {/* Outer & District Polygons in purple/lavender shades */}
            <g stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round">
              {/* North-West / Sundargarh */}
              <polygon points="36,36 74,24 88,46 66,62 42,58" fill="#C084FC" />
              {/* Jharsuguda / Sambalpur */}
              <polygon points="24,62 42,58 66,62 62,84 32,82" fill="#D8B4FE" />
              {/* Bargarh */}
              <polygon points="16,84 32,82 52,96 34,114 14,104" fill="#A855F7" />
              {/* Deogarh / Angul */}
              <polygon points="66,62 88,46 112,56 106,82 76,84 62,84" fill="#9333EA" />
              {/* Keonjhar */}
              <polygon points="88,46 122,22 146,34 134,58 112,56" fill="#A855F7" />
              {/* Mayurbhanj */}
              <polygon points="146,34 176,18 192,38 172,60 134,58" fill="#C084FC" />
              {/* Balasore */}
              <polygon points="172,60 192,38 206,54 190,74 166,72" fill="#D8B4FE" />
              {/* Bhadrak / Jajpur */}
              <polygon points="146,66 166,72 190,74 178,94 144,88" fill="#A855F7" />
              {/* Dhenkanal */}
              <polygon points="106,82 112,56 134,58 146,66 144,88 118,94" fill="#C084FC" />
              {/* Kendrapara / Jagatsinghpur */}
              <polygon points="144,88 178,94 186,108 164,118 142,106" fill="#E9D5FF" />
              {/* Cuttack / Khordha */}
              <polygon points="118,94 144,88 142,106 124,116 106,108" fill="#D8B4FE" />
              {/* Puri */}
              <polygon points="124,116 142,106 164,118 146,132 122,128" fill="#C084FC" />
              {/* Nayagarh */}
              <polygon points="94,102 118,94 124,116 104,124 88,114" fill="#E9D5FF" />
              {/* Boudh / Subarnapur */}
              <polygon points="52,96 76,84 106,82 94,102 68,108" fill="#D8B4FE" />
              {/* Balangir */}
              <polygon points="34,114 52,96 68,108 62,128 36,126" fill="#E9D5FF" />
              {/* Nuapada / Kalahandi */}
              <polygon points="18,122 36,126 62,128 54,148 26,144" fill="#C084FC" />
              {/* Kandhamal */}
              <polygon points="68,108 94,102 88,114 96,134 62,128" fill="#A855F7" />
              {/* Ganjam */}
              <polygon points="96,134 104,124 122,128 116,148 92,150" fill="#D8B4FE" />
              {/* Gajapati / Rayagada */}
              <polygon points="54,148 62,128 96,134 92,150 72,162" fill="#C084FC" />
              {/* Nabarangpur / Koraput */}
              <polygon points="26,144 54,148 72,162 46,172 22,160" fill="#E9D5FF" />
              {/* Malkangiri */}
              <polygon points="22,160 46,172 34,182 14,174" fill="#A855F7" />
            </g>
          </svg>
        </div>

        {/* Stacked Metrics */}
        <div className="flex shrink-0 flex-col gap-3 pr-1">
          {metrics.map((m) => (
            <div key={m.id} className="leading-tight">
              <p className="text-[19px] font-extrabold tracking-tight text-[#1E1633]">
                {m.value}
              </p>
              <p className="text-[11px] font-medium text-[#6E6182]">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

