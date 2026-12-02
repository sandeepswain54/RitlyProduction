"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  BatchRecord,
  BeneficiaryLogRecord,
  ConsultationRecord,
  FleetVehicleRecord,
  GrievanceRecord,
  ProductRecord,
  PurchaseOrderRecord,
  ShipmentRecord,
  SupplyRequestRecord,
  WarehouseStockRecord,
} from "@/types/supplyChain";

import type { ContractRecord } from "@/types/companyPortal";

export interface PartnerOrg {
  id: string;
  org_name: string;
  org_type: string;
  district: string;
  state: string;
  status: string;
  registration_no?: string;
  contact_person?: string;
  phone?: string;
}

export interface SupplyChainState {
  products: ProductRecord[];
  batches: BatchRecord[];
  purchaseOrders: PurchaseOrderRecord[];
  warehouseStock: WarehouseStockRecord[];
  supplyRequests: SupplyRequestRecord[];
  shipments: ShipmentRecord[];
  fleetVehicles: FleetVehicleRecord[];
  beneficiaryLogs: BeneficiaryLogRecord[];
  consultations: ConsultationRecord[];
  grievances: GrievanceRecord[];
  partners: PartnerOrg[];
  contracts: ContractRecord[];
}

const EMPTY_STATE: SupplyChainState = {
  products: [],
  batches: [],
  purchaseOrders: [],
  warehouseStock: [],
  supplyRequests: [],
  shipments: [],
  fleetVehicles: [],
  beneficiaryLogs: [],
  consultations: [],
  grievances: [],
  partners: [],
  contracts: [],
};

export function useSupplyChainData() {
  const [data, setData] = useState<SupplyChainState>(EMPTY_STATE);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/supply-chain");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel("supply-chain-global-realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public" },
          () => {
            refresh();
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
  }, [refresh]);

  const runAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/supply-chain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Action failed");
      }
      await refresh();
      return json.data;
    },
    [refresh]
  );

  return { data, loading, refresh, runAction };
}

