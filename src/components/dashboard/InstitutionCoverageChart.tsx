import React from "react";
import { BarChart3 } from "lucide-react";
import type { InstitutionSlice } from "@/types/dashboard";

interface InstitutionCoverageChartProps {
  totalLabel: string;
  slices: InstitutionSlice[];
}

export function InstitutionCoverageChart({
  totalLabel,
  slices,
}: InstitutionCoverageChartProps) {
  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate cumulative offsets starting from top (-90deg)
  const segments = slices.reduce<
    Array<InstitutionSlice & { dashArray: string; dashOffset: number }>
  >((acc, slice) => {
    const prevSum = acc.reduce((sum, item) => sum + item.percentage, 0);
    const segmentLength = (slice.percentage / 100) * circumference;
    const gap = 2.5;
    const dashArray = `${Math.max(segmentLength - gap, 0)} ${circumference}`;
    const dashOffset = -((prevSum / 100) * circumference);

    acc.push({
      ...slice,
      dashArray,
      dashOffset,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_10px_-4px_rgba(30,22,51,0.05)]">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F3E8FF] text-[#7E22CE]">
          <BarChart3 className="h-3.5 w-3.5" strokeWidth={2.2} />
        </span>
        <h3 className="text-[14.5px] font-bold text-[#1E1633]">
          Institution Coverage
        </h3>
      </div>

      {/* Donut + Legend */}
      <div className="mt-3 flex flex-1 flex-wrap items-center justify-center gap-5 sm:justify-between">
        <div className="relative flex h-[148px] w-[148px] shrink-0 items-center justify-center">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90"
            role="img"
            aria-label="Institution Coverage breakdown"
          >
            {segments.map((seg) => (
              <circle
                key={seg.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[18px] font-extrabold leading-none text-[#1E1633]">
              {totalLabel}
            </span>
            <span className="mt-1 text-[10px] font-medium leading-tight text-[#6D6080]">
              Total
              <br />
              Institutions
            </span>
          </div>
        </div>

        {/* Legend */}
        <ul className="flex flex-col gap-2.5 text-[12px] font-medium text-[#3A2D4F]">
          {slices.map((slice) => (
            <li key={slice.id} className="flex items-center gap-2.5">
              <span
                className="h-3 w-3 shrink-0 rounded-[4px]"
                style={{ backgroundColor: slice.color }}
              />
              <span>
                {slice.label}{" "}
                <span className="font-semibold text-[#1E1633]">
                  ({slice.percentage}%)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

