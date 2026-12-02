import { useCallback, useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { useAuth } from "../contexts/AuthContext";
import type {
  AwarenessContent,
  FieldTask,
  FieldVisitReport,
  InspectionReport,
  NotificationItem,
  OrganizationItem,
} from "../types/mobile";

export interface MobileDataState {
  tasks: FieldTask[];
  fieldReports: FieldVisitReport[];
  inspections: InspectionReport[];
  institutions: OrganizationItem[];
  awareness: AwarenessContent[];
  notifications: NotificationItem[];
}

export function useMobileData() {
  const { employee } = useAuth();
  const [data, setData] = useState<MobileDataState>({
    tasks: [],
    fieldReports: [],
    inspections: [],
    institutions: [],
    awareness: [],
    notifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = useCallback(async () => {
    if (!employee) {
      setLoading(false);
      return;
    }

    try {
      const [tasksRes, reportsRes, inspRes, orgsRes, awareRes, notifRes] =
        await Promise.all([
          supabase
            .from("field_tasks")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("field_visit_reports")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("inspection_reports")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase
            .from("organizations")
            .select("id, org_name, org_type, district, state, address, contact_person, phone, is_verified")
            .in("org_type", ["institution", "healthcare", "ngo"])
            .order("org_name", { ascending: true }),
          supabase
            .from("awareness_content")
            .select("*")
            .eq("is_published", true)
            .order("created_at", { ascending: false }),
          supabase
            .from("notifications")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(30),
        ]);

      setData({
        tasks: (tasksRes.data ?? []) as FieldTask[],
        fieldReports: (reportsRes.data ?? []) as FieldVisitReport[],
        inspections: (inspRes.data ?? []) as InspectionReport[],
        institutions: (orgsRes.data ?? []) as OrganizationItem[],
        awareness: (awareRes.data ?? []) as AwarenessContent[],
        notifications: (notifRes.data ?? []) as NotificationItem[],
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [employee]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchAll]);

  useEffect(() => {
    if (!employee) return;

    const channel = supabase
      .channel(`govt-mobile-${employee.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "field_tasks" },
        () => fetchAll()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "field_visit_reports" },
        () => fetchAll()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "inspection_reports" },
        () => fetchAll()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "awareness_content" },
        () => fetchAll()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        () => fetchAll()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [employee, fetchAll]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAll();
  }, [fetchAll]);

  return { data, loading, refreshing, onRefresh, reload: fetchAll };
}
