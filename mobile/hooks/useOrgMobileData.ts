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
  // NGO
  ngoBeneficiaries: any[];
  ngoDistributions: any[];
  ngoShortageRequests: any[];
  awarenessSessions: any[];
  surveys: any[];
  surveyResponses: any[];
  // Healthcare
  facilities: any[];
  hcInventory: any[];
  hcReceipts: any[];
  hcIssues: any[];
  hcAdjustments: any[];
  hcInspections: any[];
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
  ngoBeneficiaries: [],
  ngoDistributions: [],
  ngoShortageRequests: [],
  awarenessSessions: [],
  surveys: [],
  surveyResponses: [],
  facilities: [],
  hcInventory: [],
  hcReceipts: [],
  hcIssues: [],
  hcAdjustments: [],
  hcInspections: [],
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
      } else if (orgEmployee.org_type === "ngo") {
        const [ben, dist, short, sess, surv, resp] = await Promise.all([
          supabase.from("ngo_beneficiaries").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("ngo_distribution_records").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("ngo_shortage_requests").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("awareness_sessions").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("surveys").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("survey_responses").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
        ]);
        next.ngoBeneficiaries = ben.data ?? [];
        next.ngoDistributions = dist.data ?? [];
        next.ngoShortageRequests = short.data ?? [];
        next.awarenessSessions = sess.data ?? [];
        next.surveys = surv.data ?? [];
        next.surveyResponses = resp.data ?? [];
      } else if (orgEmployee.org_type === "healthcare") {
        const [fac, inv, rec, iss, adj, insp, sess] = await Promise.all([
          supabase.from("facilities").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("healthcare_inventory").select("*").eq("org_id", orgEmployee.org_id).order("updated_at", { ascending: false }),
          supabase.from("healthcare_stock_receipts").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("healthcare_stock_issues").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("healthcare_stock_adjustments").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("healthcare_inspections").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
          supabase.from("awareness_sessions").select("*").eq("org_id", orgEmployee.org_id).order("created_at", { ascending: false }),
        ]);
        next.facilities = fac.data ?? [];
        next.hcInventory = inv.data ?? [];
        next.hcReceipts = rec.data ?? [];
        next.hcIssues = iss.data ?? [];
        next.hcAdjustments = adj.data ?? [];
        next.hcInspections = insp.data ?? [];
        next.awarenessSessions = sess.data ?? [];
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

