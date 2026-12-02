"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface OrgEmployeeRecord {
  id: string;
  org_id: string;
  org_type: "institution" | "warehouse" | "logistics";
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  role: string;
  department_unit: string;
  assigned_location: string;
  reporting_manager: string;
  joining_date: string;
  is_active: boolean;
}

export interface OrgTaskRecord {
  id: string;
  task_code: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  task_type: string;
  title: string;
  reference_no: string;
  location: string;
  target_qty: number;
  status: string;
  created_at: string;
}

export interface OrgGenericRow {
  id: string;
  [key: string]: string | number | boolean | null | undefined;
}

export interface OrgOperationsState {
  employees: OrgEmployeeRecord[];
  tasks: OrgTaskRecord[];
  hostels?: OrgGenericRow[];
  instInventory?: OrgGenericRow[];
  distributions?: OrgGenericRow[];
  awareness?: OrgGenericRow[];
  receipts?: OrgGenericRow[];
  adjustments?: OrgGenericRow[];
  pickingTasks?: OrgGenericRow[];
  trips?: OrgGenericRow[];
  deliveries?: OrgGenericRow[];
}

export function useOrgOperations(orgType: "institution" | "warehouse" | "logistics") {
  const [ops, setOps] = useState<OrgOperationsState>({ employees: [], tasks: [] });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/org/operations?orgType=${orgType}`);
      if (res.ok) {
        const json = await res.json();
        setOps(json);
      }
    } finally {
      setLoading(false);
    }
  }, [orgType]);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (active) await refresh();
    })();

    const supabase = createClient();
    const ch = supabase
      .channel(`org-ops-${orgType}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "org_employees" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "org_operational_tasks" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "institution_distribution_records" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "warehouse_receipts" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "picking_tasks" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "logistics_trips" }, () => refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "delivery_confirmations" }, () => refresh())
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(ch);
    };
  }, [orgType, refresh]);

  const runOp = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/org/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Operation failed");
      await refresh();
      return json;
    },
    [refresh]
  );

  return { ops, loading, refresh, runOp };
}
