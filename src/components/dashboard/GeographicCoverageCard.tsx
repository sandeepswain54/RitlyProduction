"use client";

import React from "react";
import { Map } from "lucide-react";
import type { GeographicMetric } from "@/types/dashboard";
import {
  OpenStreetMapView,
  type MapMarker,
  type MapRoute,
} from "@/components/shared/OpenStreetMapView";

interface GeographicCoverageCardProps {
  metrics: GeographicMetric[];
  markers?: MapMarker[];
  routes?: MapRoute[];
}

export function GeographicCoverageCard({
  metrics,
  markers = [],
  routes = [],
}: GeographicCoverageCardProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-[#EFE9F5] bg-white p-5 shadow-[0_2px_10px_-4px_rgba(30,22,51,0.05)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F3E8FF] text-[#7E22CE]">
            <Map className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <h3 className="text-[14.5px] font-bold text-[#1E1633]">
            Live OpenStreetMap Coverage
          </h3>
        </div>
        <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
          Live
        </span>
      </div>

      {/* Interactive OpenStreetMap */}
      <div className="mt-3">
        <OpenStreetMapView
          heightClass="h-40"
          markers={markers}
          routes={routes}
        />
      </div>

      {/* Live Metrics */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#F4EEF9] pt-3">
        {metrics.map((m) => (
          <div key={m.id} className="leading-tight">
            <p className="text-[17px] font-extrabold tracking-tight text-[#1E1633]">
              {m.value}
            </p>
            <p className="text-[10.5px] font-medium text-[#6E6182]">
              {m.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
