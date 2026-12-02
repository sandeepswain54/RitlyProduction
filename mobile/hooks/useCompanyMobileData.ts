import { useCallback, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useAuth } from "../contexts/AuthContext";
import type {
  CompanyBatch,
  CompanyOrder,
  CompanyProduct,
  DispatchAssignment,
  NotificationItem,
  ProductionRecord,
  ProductionTask,
  QcTemplate,
  QualityInspectionRecord,
} from "../types/mobile";

export interface CompanyMobileDataState {
  products: CompanyProduct[];
  batches: CompanyBatch[];
  productionTasks: ProductionTask[];
  productionRecords: ProductionRecord[];
  qcTemplates: QcTemplate[];
  inspections: QualityInspectionRecord[];
  orders: CompanyOrder[];
  dispatchAssignments: DispatchAssignment[];
  notifications: NotificationItem[];
}

export function useCompanyMobileData() {
  const { companyEmployee } = useAuth();
  const [data, setData] = useState<CompanyMobileDataState>({
    products: [],
    batches: [],
    productionTasks: [],
    productionRecords: [],
    qcTemplates: [],
    inspections: [],
    orders: [],
    dispatchAssignments: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!companyEmployee) {
      setLoading(false);
      return;
    }

    try {
      const [
        prodRes,
        batchRes,
        tasksRes,
        recRes,
        tplRes,
        qcRes,
        ordRes,
        dispRes,
        notifRes,
      ] = await Promise.all([
        supabase
          .from("products")
          .select("id, org_id, name, sku, category, pack_size, status")
          .eq("org_id", companyEmployee.company_id)
          .order("name", { ascending: true }),
        supabase
          .from("batches")
          .select("*")
          .eq("org_id", companyEmployee.company_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("production_tasks")
          .select("*")
          .eq("company_id", companyEmployee.company_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("production_records")
          .select("*")
          .eq("company_id", companyEmployee.company_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("qc_test_templates")
          .select("*")
          .eq("company_id", companyEmployee.company_id)
          .eq("is_active", true),
        supabase
          .from("quality_inspections")
          .select("*")
          .eq("company_id", companyEmployee.company_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("purchase_orders")
          .select("id, po_number, buyer_name, product_name, quantity, status, expected_delivery, created_at")
          .order("created_at", { ascending: false })
          .limit(40),
        supabase
          .from("dispatch_assignments")
          .select("*")
          .eq("company_id", companyEmployee.company_id)
          .order("created_at", { ascending: false }),
        supabase
          .from("notifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      setData({
        products: (prodRes.data ?? []) as CompanyProduct[],
        batches: (batchRes.data ?? []) as CompanyBatch[],
        productionTasks: (tasksRes.data ?? []) as ProductionTask[],
        productionRecords: (recRes.data ?? []) as ProductionRecord[],
        qcTemplates: (tplRes.data ?? []) as QcTemplate[],
        inspections: (qcRes.data ?? []) as QualityInspectionRecord[],
        orders: (ordRes.data ?? []) as CompanyOrder[],
        dispatchAssignments: (dispRes.data ?? []) as DispatchAssignment[],
        notifications: (notifRes.data ?? []) as NotificationItem[],
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [companyEmployee]);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchAll();
    }, 0);
    return () => clearTimeout(t);
  }, [fetchAll]);

  useEffect(() => {
    if (!companyEmployee) return;

    const ch = supabase
      .channel(`company-mobile-${companyEmployee.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "production_tasks" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "production_records" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "batches" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "quality_inspections" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "qc_test_templates" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "dispatch_assignments" }, () => fetchAll())
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => fetchAll())
      .subscribe();

    return () => {
      supabase.removeChannel(ch);
    };
  }, [companyEmployee, fetchAll]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void fetchAll();
  }, [fetchAll]);

  return { data, loading, refreshing, onRefresh, reload: fetchAll };
}

