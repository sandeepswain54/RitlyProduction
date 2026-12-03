"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  ActivityPoint,
  GeographicMetric,
  InstitutionSlice,
  KpiStat,
} from "@/types/dashboard";
import type { MapMarker, MapRoute } from "@/components/shared/OpenStreetMapView";

export interface LiveFeedItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  created_at: string;
}

export interface AdminTelemetryState {
  kpis: KpiStat[];
  totalInstitutions: string;
  coverageSlices: InstitutionSlice[];
  activitySeries: ActivityPoint[];
  geoMetrics: GeographicMetric[];
  mapMarkers: MapMarker[];
  mapRoutes: MapRoute[];
  liveFeed: LiveFeedItem[];
}

export function useAdminTelemetry() {
  const [telemetry, setTelemetry] = useState<AdminTelemetryState | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/telemetry");
      if (res.ok) {
        const json = await res.json();
        setTelemetry(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (active) await refresh();
    })();

    const supabase = createClient();
    const channel = supabase
      .channel("super-admin-realtime")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        void refresh();
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  return { telemetry, loading, refresh };
}
