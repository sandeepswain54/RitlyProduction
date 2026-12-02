"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface GovtEmployee {
  id: string;
  auth_user_id: string | null;
  govt_org_id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  role: "District Officer" | "Field Officer" | "Inspection Officer";
  state: string;
  district: string;
  block: string;
  reporting_officer: string;
  is_active: boolean;
  created_at: string;
}

export interface FieldTask {
  id: string;
  task_code: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  assigned_role: string;
  institution_org_id: string | null;
  institution_name: string;
  institution_type: string;
  district: string;
  block: string;
  address: string;
  contact_person: string;
  task_type: string;
  priority: string;
  deadline: string | null;
  instructions: string;
  status: string;
  created_at: string;
}

export interface FieldVisitReport {
  id: string;
  report_code: string;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  institution_name: string;
  institution_type: string;
  district: string;
  block: string;
  visit_at: string;
  product_category: string;
  products_available: boolean;
  available_qty: number;
  distributed_qty: number;
  near_expiry_qty: number;
  expired_qty: number;
  has_shortage: boolean;
  shortage_details: string;
  remarks: string;
  photo_urls: string[];
  review_status: string;
  reviewer_remarks: string;
  created_at: string;
}

export interface InspectionReport {
  id: string;
  inspection_code: string;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  institution_name: string;
  district: string;
  block: string;
  recorded_stock: number;
  verified_stock: number;
  discrepancy: number;
  expiry_status: string;
  damaged_qty: number;
  register_verified: boolean;
  observations: string;
  outcome: string;
  evidence_urls: string[];
  corrective_action: string;
  review_status: string;
  created_at: string;
}

export interface AwarenessItem {
  id: string;
  title: string;
  category: string;
  language: string;
  summary: string;
  body: string;
  media_url: string;
  is_published: boolean;
  created_at: string;
}

export interface GovtInstitutionOption {
  id: string;
  org_name: string;
  org_type: string;
  district: string;
  state: string;
  address: string;
  contact_person: string;
  phone: string;
}

export interface GovtOperationsState {
  employees: GovtEmployee[];
  tasks: FieldTask[];
  fieldReports: FieldVisitReport[];
  inspectionReports: InspectionReport[];
  awarenessContent: AwarenessItem[];
  institutions: GovtInstitutionOption[];
}

const EMPTY_OPS: GovtOperationsState = {
  employees: [],
  tasks: [],
  fieldReports: [],
  inspectionReports: [],
  awarenessContent: [],
  institutions: [],
};

export function useGovtOperations() {
  const [ops, setOps] = useState<GovtOperationsState>(EMPTY_OPS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/govt/operations");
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

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null =
      null;
    try {
      const supabase = createClient();
      channel = supabase
        .channel("govt-ops-realtime")
        .on("postgres_changes", { event: "*", schema: "public" }, () => {
          void refresh();
        })
        .subscribe();
    } catch {
      // ignore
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

  const runOp = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      const res = await fetch("/api/govt/operations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Operation failed");
      }
      await refresh();
      return json.data;
    },
    [refresh]
  );

  return { ops, loading, refresh, runOp };
}

