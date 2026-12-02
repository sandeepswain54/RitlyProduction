import type { SupabaseClient } from "@supabase/supabase-js";

export interface NotifyInput {
  recipient_org_id?: string | null;
  recipient_role: string;
  title: string;
  message: string;
  target_tab: string;
  actor_name?: string;
}

export async function emitNotifications(
  supabase: SupabaseClient,
  items: NotifyInput[]
) {
  if (items.length === 0) return;
  try {
    await supabase.from("notifications").insert(
      items.map((i) => ({
        recipient_org_id: i.recipient_org_id ?? null,
        recipient_role: i.recipient_role,
        title: i.title,
        message: i.message,
        target_tab: i.target_tab,
        actor_name: i.actor_name || "RitlyProduction",
      }))
    );
  } catch {
    // Non-blocking: never fail core business transaction if notifications table is missing
  }
}

