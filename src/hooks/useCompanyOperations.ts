"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface CompanyEmployeeRecord {
  id: string;
  auth_user_id: string | null;
  company_id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  role: "Production Operator" | "QC Inspector" | "Dispatch Staff";
  manufacturing_unit: string;
  joining_date: string;
  reporting_manager: string;
  is_active: boolean;
  created_at: string;
}

export interface ProductionTaskRecord {
  id: string;
  task_code: string;
  company_id: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  manufacturing_unit: string;
  shift: string;
  target_qty: number;
  produced_qty: number;
  target_date: string | null;
  instructions: string;
  status: string;
  created_at: string;
}

export interface ProductionRecordItem {
  id: string;
  record_code: string;
  company_id: string;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  manufacturing_unit: string;
  production_date: string;
  shift: string;
  planned_qty: number;
  actual_qty: number;
  rejected_qty: number;
  damaged_qty: number;
  batch_id: string | null;
  batch_no: string;
  expiry_date: string | null;
  remarks: string;
  created_at: string;
}

export interface QcTemplateRecord {
  id: string;
  company_id: string;
  product_id: string | null;
  product_name: string;
  dimensions_spec: string;
  absorbency_spec: string;
  material_spec: string;
  packaging_spec: string;
  visual_spec: string;
  is_active: boolean;
}

export interface DispatchAssignmentRecord {
  id: string;
  assignment_code: string;
  company_id: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  order_id: string | null;
  po_number: string;
  buyer_name: string;
  product_name: string;
  requested_qty: number;
  picked_qty: number;
  packed_qty: number;
  batch_no: string;
  vehicle_no: string;
  driver_name: string;
  transporter_name: string;
  dispatch_date: string | null;
  proof_url: string;
  shipment_no: string;
  status: string;
  created_at: string;
}

export interface CompanyOperationsState {
  employees: CompanyEmployeeRecord[];
  productionTasks: ProductionTaskRecord[];
  productionRecords: ProductionRecordItem[];
  qcTemplates: QcTemplateRecord[];
  dispatchAssignments: DispatchAssignmentRecord[];
}

const EMPTY_OPS: CompanyOperationsState = {
  employees: [],
  productionTasks: [],
  productionRecords: [],
  qcTemplates: [],
  dispatchAssignments: [],
};

export function useCompanyOperations() {
  const [ops, setOps] = useState<CompanyOperationsState>(EMPTY_OPS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/company/operations");
      if (res.ok) {
        const json = await res.json();
        setOps(json);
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
      .channel("company-ops-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "company_employees" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "production_tasks" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "production_records" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "qc_test_templates" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "dispatch_assignments" }, () => refresh())
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  const runOp = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/company/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Operation failed");
      }
      await refresh();
      return json;
    },
    [refresh]
  );

  return { ops, loading, refresh, runOp };
}

