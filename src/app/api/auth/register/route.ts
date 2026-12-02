import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hashPassword, setOrgSessionCookie } from "@/lib/auth";
import { emitNotifications } from "@/lib/notify";
import type { OrgType } from "@/types/organization";

const VALID_ORG_TYPES: OrgType[] = [
  "Government Department",
  "NGO",
  "Educational Institution",
  "Healthcare Organization",
  "Company / Manufacturer",
  "Warehouse",
  "Logistic Partner",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      org_type,
      org_name,
      registration_no,
      org_level = "",
      state,
      district,
      address,
      focus_areas = [],
      contact_person,
      phone,
      email,
      password,
    } = body;

    if (
      !VALID_ORG_TYPES.includes(org_type) ||
      !org_name?.trim() ||
      !registration_no?.trim() ||
      !state?.trim() ||
      !district?.trim() ||
      !address?.trim() ||
      !contact_person?.trim() ||
      !phone?.trim() ||
      !email?.trim() ||
      !password ||
      password.length < 6
    ) {
      return NextResponse.json(
        { error: "Please fill in all required fields (password min 6 chars)." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const supabase = await createClient();

    // Check if email already exists
    const { data: existing, error: lookupError } = await supabase
      .from("organizations")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json(
        {
          error:
            "Database error. Make sure you ran supabase/schema.sql in Supabase SQL Editor.",
          details: lookupError.message,
        },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email is already registered." },
        { status: 409 }
      );
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const application_id = `ORG-2025-${randomDigits}`;
    const password_hash = hashPassword(password);

    const { data: inserted, error: insertError } = await supabase
      .from("organizations")
      .insert({
        application_id,
        org_type,
        org_name: org_name.trim(),
        registration_no: registration_no.trim(),
        org_level: org_level.trim(),
        state: state.trim(),
        district: district.trim(),
        address: address.trim(),
        focus_areas: Array.isArray(focus_areas) ? focus_areas : [],
        contact_person: contact_person.trim(),
        phone: phone.trim(),
        email: normalizedEmail,
        password_hash,
        status: "pending",
        payment_status: "unpaid",
      })
      .select(
        "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, status, payment_status, selected_plan, amount_paid, created_at, updated_at"
      )
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to register organization." },
        { status: 500 }
      );
    }

    await setOrgSessionCookie(inserted.id, inserted.email);

    await emitNotifications(supabase, [
      {
        recipient_role: "Super Admin",
        title: "New Organization Registration",
        message: `${inserted.org_name} (${inserted.org_type}) submitted registration ${inserted.application_id}.`,
        target_tab: "approval-verification",
        actor_name: inserted.org_name,
      },
    ]);

    return NextResponse.json(
      { organization: inserted, application_id: inserted.application_id },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected server error." },
      { status: 500 }
    );
  }
}

