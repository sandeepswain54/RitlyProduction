"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { OrganizationRecord } from "@/types/organization";
import type { PurchaseOrderRecord, ShipmentRecord } from "@/types/supplyChain";
import type { PartnerOrg } from "@/hooks/useSupplyChainData";
import type {
  ApiIntegrationRecord,
  ApiSyncLogRecord,
  BatchHistoryRecord,
  CompanyUserRecord,
  ComplianceDocumentRecord,
  ContractRecord,
  ExtendedBatchRecord,
  ExtendedProductRecord,
  ManufacturingUnitRecord,
  QualityInspectionRecord,
  StockMovementRecord,
} from "@/types/companyPortal";

export interface CompanyPortalData {
  company: OrganizationRecord | null;
  products: ExtendedProductRecord[];
  batches: ExtendedBatchRecord[];
  batchHistory: BatchHistoryRecord[];
  orders: PurchaseOrderRecord[];
  contracts: ContractRecord[];
  shipments: ShipmentRecord[];
  stockMovements: StockMovementRecord[];
  inspections: QualityInspectionRecord[];
  complianceDocs: ComplianceDocumentRecord[];
  units: ManufacturingUnitRecord[];
  users: CompanyUserRecord[];
  integrations: ApiIntegrationRecord[];
  syncLogs: ApiSyncLogRecord[];
  partners: PartnerOrg[];
}

const EMPTY_DATA: CompanyPortalData = {
  company: null,
  products: [],
  batches: [],
  batchHistory: [],
  orders: [],
  contracts: [],
  shipments: [],
  stockMovements: [],
  inspections: [],
  complianceDocs: [],
  units: [],
  users: [],
  integrations: [],
  syncLogs: [],
  partners: [],
};

export function useCompanyPortalData() {
  const [data, setData] = useState<CompanyPortalData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/company");
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j.error || "Failed to load company data.");
        return;
      }
      const json = await res.json();
      setData(json);
      setError("");
    } catch {
      setError("Network error loading company data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (active) await refresh();
    })();

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel("company-portal-realtime")
        .on("postgres_changes", { event: "*", schema: "public" }, () => {
          refresh();
        })
        .subscribe();
    } catch {
      // ignore if realtime unavailable
    }

    return () => {
      active = false;
      if (channel) {
        try {
          const supabase = createClient();
          supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [refresh]);

  const runAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Operation failed");
      }
      await refresh();
      return json;
    },
    [refresh]
  );

  const uploadFile = useCallback(async (file: File, bucket: string) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    const res = await fetch("/api/storage/upload", {
      method: "POST",
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "File upload failed");
    }
    return json.url as string;
  }, []);

  return { data, loading, error, refresh, runAction, uploadFile };
}
