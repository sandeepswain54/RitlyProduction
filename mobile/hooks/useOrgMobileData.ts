import { useCallback, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useAuth } from "../contexts/AuthContext";
import type { NotificationItem } from "../types/mobile";

export interface OrgMobileDataState {
  tasks: any[];
  notifications: NotificationItem[];
  shipments: any[];
  supplyRequests: any[];
  // Institution
  hostels: any[];
  instInventory: any[];
  distributions: any[];
  awareness: any[];
  // Warehouse
  warehouseStock: any[];
  receipts: any[];
  adjustments: any[];
  pickingTasks: any[];
  // Logistics
  trips: any[];
  deliveries: any[];
  fleetVehicles: any[];
  orgStaff: any[];
}

const EMPTY: OrgMobileDataState = {
  tasks: [],
  notifications: [],
  shipments: [],
  supplyRequests: [],
  hostels: [],
  instInventory: [],
  distributions: [],
  awareness: [],
  warehouseStock: [],
  receipts: [],
  adjustments: [],
  pickingTasks: [],
  trips: [],
  deliveries: [],
  fleetVehicles: [],
  orgStaff: [],
};

export function useOrgMobileData() {
  const { orgEmployee } = useAuth();
  const [data, setData] = useState<OrgMobileDataState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!orgEmployee) {
      setLoading(false);
      return;
    }

    try {
      const [tasksRes, notifRes, shipRes, reqRes] = await Promise.all([
        supabase
          .from("org_operational_tasks")
          .select("*")
          .eq("org_id", orgEmployee.org_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("shipments")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("supply_requests")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

      const next: OrgMobileDataState = {
        ...EMPTY,
        tasks: tasksRes.data ?? [],
        notifications: (notifRes.data ?? []) as NotificationItem[],
        shipments: shipRes.data ?? [],
        supplyRequests: reqRes.data ?? [],
      };

      if (orgEmployee.org_type === "institution") {
        const [h, inv, dist, aw] = await Promise.all([
          supabase.from("institution_hostels").select("*").eq("org_id", orgEmployee.org_id),
          supabase.from("institution_inventory").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("institution_distribution_records").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("institution_awareness_activities").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
        ]);
        next.hostels = h.data ?? [];
        next.instInventory = inv.data ?? [];
        next.distributions = dist.data ?? [];
        next.awareness = aw.data ?? [];
      } else if (orgEmployee.org_type === "warehouse") {
        const [ws, rec, adj, pck] = await Promise.all([
          supabase.from("warehouse_stock").select("*").order("created_at", { ascending: false }),
          supabase.from("warehouse_receipts").select("*").eq("warehouse_org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("warehouse_stock_adjustments").select("*").eq("warehouse_org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("picking_tasks").select("*").eq("warehouse_org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
        ]);
        next.warehouseStock = (ws.data ?? []).filter(
          (w: any) => !w.warehouse_org_id || w.warehouse_org_id === orgEmployee.org_id
        );
        next.receipts = rec.data ?? [];
        next.adjustments = adj.data ?? [];
        next.pickingTasks = pck.data ?? [];
      } else if (orgEmployee.org_type === "logistics") {
        const [tr, del, fl, st] = await Promise.all([
          supabase.from("logistics_trips").select("*").eq("logistics_org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("delivery_confirmations").select("*").eq("logistics_org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("fleet_vehicles").select("*").eq("org_id", orgEmployee.org_id),
          supabase.from("org_employees").select("*").eq("org_id", orgEmployee.org_id),
        ]);
        next.trips = tr.data ?? [];
        next.deliveries = del.data ?? [];
        next.fleetVehicles = fl.data ?? [];
        next.orgStaff = st.data ?? [];
      }

      setData(next);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orgEmployee]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchAll();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchAll]);

  useEffect(() => {
    if (!orgEmployee) return;
    const ch = supabase
      .channel(`org-mobile-${orgEmployee.id}`)
      .on("postgres_changes", { event: "*", schema: "public" }, () => fetchAll())
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [orgEmployee, fetchAll]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchAll();
  }, [fetchAll]);

  return { data, loading, refreshing, onRefresh, reload: fetchAll };
}

