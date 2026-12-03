import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

export type OfflineActionType =
  | "ngo_beneficiary"
  | "ngo_distribution"
  | "ngo_shortage"
  | "awareness_session"
  | "survey_response"
  | "healthcare_issue"
  | "healthcare_inspection";

export interface OfflineQueueItem {
  id: string;
  idempotency_key: string;
  org_id: string;
  employee_id: string;
  action_type: OfflineActionType;
  label: string;
  payload: Record<string, any>;
  created_at: string;
}

const storageKey = (orgId: string) => `ritly_offline_queue_${orgId}`;

export function makeIdempotencyKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function getOfflineQueue(orgId: string): Promise<OfflineQueueItem[]> {
  try {
    const raw = await AsyncStorage.getItem(storageKey(orgId));
    return raw ? (JSON.parse(raw) as OfflineQueueItem[]) : [];
  } catch {
    return [];
  }
}

export async function enqueueOfflineAction(
  orgId: string,
  employeeId: string,
  actionType: OfflineActionType,
  label: string,
  payload: Record<string, any>
): Promise<OfflineQueueItem> {
  const key = payload.idempotency_key || makeIdempotencyKey(actionType);
  const item: OfflineQueueItem = {
    id: key,
    idempotency_key: key,
    org_id: orgId,
    employee_id: employeeId,
    action_type: actionType,
    label,
    payload: { ...payload, idempotency_key: key },
    created_at: new Date().toISOString(),
  };
  const current = await getOfflineQueue(orgId);
  current.push(item);
  await AsyncStorage.setItem(storageKey(orgId), JSON.stringify(current));
  return item;
}

async function replayItem(item: OfflineQueueItem): Promise<void> {
  const p = item.payload;
  switch (item.action_type) {
    case "ngo_beneficiary": {
      const { error } = await supabase.from("ngo_beneficiaries").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
    case "ngo_distribution": {
      const { error } = await supabase.from("ngo_distribution_records").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
    case "ngo_shortage": {
      const { error } = await supabase.from("ngo_shortage_requests").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
    case "awareness_session": {
      const { error } = await supabase.from("awareness_sessions").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
    case "survey_response": {
      const { error } = await supabase.from("survey_responses").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
    case "healthcare_issue": {
      const { error } = await supabase.rpc("issue_healthcare_stock", p);
      if (error) throw new Error(error.message);
      break;
    }
    case "healthcare_inspection": {
      const { error } = await supabase.from("healthcare_inspections").insert(p);
      if (error && error.code !== "23505") throw new Error(error.message);
      break;
    }
  }
}

export async function syncOfflineQueue(
  orgId: string
): Promise<{ synced: number; failed: number; remaining: number; lastError?: string }> {
  const queue = await getOfflineQueue(orgId);
  if (queue.length === 0) return { synced: 0, failed: 0, remaining: 0 };

  const remainingItems: OfflineQueueItem[] = [];
  let synced = 0;
  let failed = 0;
  let lastError: string | undefined;

  for (const item of queue) {
    try {
      await replayItem(item);
      synced += 1;
    } catch (err: any) {
      failed += 1;
      lastError = err?.message || "Sync error";
      remainingItems.push(item);
    }
  }

  await AsyncStorage.setItem(storageKey(orgId), JSON.stringify(remainingItems));
  return { synced, failed, remaining: remainingItems.length, lastError };
}

