import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { OrgStatus } from "@/types/organization";

const VALID_STATUSES: OrgStatus[] = [
  "pending",
  "under_review",
  "approved",
  "rejected",
];

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select(
      "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, status, payment_status, selected_plan, stripe_session_id, amount_paid, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ organizations: data ?? [] });
}

export async function PATCH(request: Request) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, status } = await request.json();

    if (!id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Valid organization id and status are required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("organizations")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select(
        "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, status, payment_status, selected_plan, stripe_session_id, amount_paid, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || "Failed to update organization status." },
        { status: 500 }
      );
    }

    return NextResponse.json({ organization: data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

