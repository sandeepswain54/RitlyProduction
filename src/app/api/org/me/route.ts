import { NextResponse } from "next/server";
import { getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const session = await getOrgSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const { data: org, error } = await supabase
    .from("organizations")
    .select(
      "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, status, payment_status, selected_plan, stripe_session_id, amount_paid, created_at, updated_at"
    )
    .eq("id", session.orgId)
    .maybeSingle();

  if (error || !org) {
    return NextResponse.json({ error: "Organization not found" }, { status: 404 });
  }

  return NextResponse.json({ organization: org });
}

