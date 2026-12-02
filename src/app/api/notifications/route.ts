import { NextResponse } from "next/server";
import { getAdminSession, getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();

  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();

  if (adminSession) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("recipient_role", "Super Admin")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) return NextResponse.json({ notifications: [] });
    return NextResponse.json({ notifications: data ?? [] });
  }

  // Organization user: fetch notifications addressed to their org_id OR their org_type (with null recipient_org_id)
  const { data: org } = await supabase
    .from("organizations")
    .select("org_type")
    .eq("id", orgSession!.orgId)
    .single();

  const role = org?.org_type || "";
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .or(`recipient_org_id.eq.${orgSession!.orgId},and(recipient_org_id.is.null,recipient_role.eq.${role})`)
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return NextResponse.json({ notifications: [] });
  return NextResponse.json({ notifications: data ?? [] });
}

export async function PATCH(request: Request) {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();

  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const supabase = await createClient();

  if (body.markAll && adminSession) {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_role", "Super Admin");
    return NextResponse.json({ ok: true });
  }

  if (body.markAll && orgSession) {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("recipient_org_id", orgSession.orgId);
    return NextResponse.json({ ok: true });
  }

  if (body.id) {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", body.id);
  }

  return NextResponse.json({ ok: true });
}

