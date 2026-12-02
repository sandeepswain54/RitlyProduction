import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { emitNotifications } from "@/lib/notify";

async function requireGovtOrg() {
  const session = await getOrgSession();
  if (!session) return null;
  const supabase = await createClient();
  const { data: org } = await supabase
    .from("organizations")
    .select("id, org_name, org_type, state, district")
    .eq("id", session.orgId)
    .single();
  if (!org || org.org_type !== "Government Department") return null;
  return { session, org, supabase };
}

export async function GET() {
  const ctx = await requireGovtOrg();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { org, supabase } = ctx;

  const [empRes, taskRes, fieldRepRes, inspRepRes, awareRes, instRes] =
    await Promise.all([
      supabase
        .from("govt_employees")
        .select("*")
        .eq("govt_org_id", org.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("field_tasks")
        .select("*")
        .eq("govt_org_id", org.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("field_visit_reports")
        .select("*")
        .eq("govt_org_id", org.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("inspection_reports")
        .select("*")
        .eq("govt_org_id", org.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("awareness_content")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("organizations")
        .select("id, org_name, org_type, district, state, address, contact_person, phone")
        .in("org_type", ["Educational Institution", "Healthcare Organization", "NGO"])
        .eq("status", "approved"),
    ]);

  return NextResponse.json({
    employees: empRes.data ?? [],
    tasks: taskRes.data ?? [],
    fieldReports: fieldRepRes.data ?? [],
    inspectionReports: inspRepRes.data ?? [],
    awarenessContent: awareRes.data ?? [],
    institutions: instRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const ctx = await requireGovtOrg();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { org, supabase } = ctx;

  try {
    const { action, payload } = await request.json();

    switch (action) {
      case "create_employee": {
        const email = String(payload.email || "").trim().toLowerCase();
        const tempPassword = String(payload.password || "").trim();
        if (!email || !payload.full_name?.trim() || !payload.employee_id?.trim() || !payload.district?.trim()) {
          return NextResponse.json(
            { error: "Full name, Employee ID, Email, and District are required." },
            { status: 400 }
          );
        }

        let authUserId: string | null = null;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;

        if (serviceKey) {
          const adminClient = createSupabaseAdmin(url, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
          });
          if (tempPassword.length >= 6) {
            const { data: created, error: authErr } =
              await adminClient.auth.admin.createUser({
                email,
                password: tempPassword,
                email_confirm: true,
                user_metadata: {
                  full_name: payload.full_name,
                  role: payload.role,
                  employee_id: payload.employee_id,
                },
              });
            if (authErr) {
              return NextResponse.json({ error: authErr.message }, { status: 400 });
            }
            authUserId = created.user.id;
          } else {
            const { data: invited, error: invErr } =
              await adminClient.auth.admin.inviteUserByEmail(email);
            if (invErr) {
              return NextResponse.json({ error: invErr.message }, { status: 400 });
            }
            authUserId = invited.user.id;
          }
        } else {
          // Fallback using signUp when SUPABASE_SERVICE_ROLE_KEY is not configured
          if (tempPassword.length < 6) {
            return NextResponse.json(
              {
                error:
                  "Provide a temporary password (min 6 chars) or add SUPABASE_SERVICE_ROLE_KEY to .env.local for email invites.",
              },
              { status: 400 }
            );
          }
          const { data: signed, error: signErr } = await supabase.auth.signUp({
            email,
            password: tempPassword,
            options: {
              data: {
                full_name: payload.full_name,
                role: payload.role,
                employee_id: payload.employee_id,
              },
            },
          });
          if (signErr) {
            return NextResponse.json({ error: signErr.message }, { status: 400 });
          }
          authUserId = signed.user?.id ?? null;
        }

        const { data: employee, error: empErr } = await supabase
          .from("govt_employees")
          .insert({
            auth_user_id: authUserId,
            govt_org_id: org.id,
            employee_id: payload.employee_id.trim(),
            full_name: payload.full_name.trim(),
            email,
            phone: payload.phone || "",
            designation: payload.designation || payload.role,
            role: payload.role,
            state: payload.state || org.state || "Odisha",
            district: payload.district.trim(),
            block: payload.block || "",
            reporting_officer: payload.reporting_officer || "",
            is_active: true,
          })
          .select()
          .single();

        if (empErr) {
          return NextResponse.json({ error: empErr.message }, { status: 400 });
        }

        return NextResponse.json({ data: employee }, { status: 201 });
      }

      case "toggle_employee_active": {
        const { data, error } = await supabase
          .from("govt_employees")
          .update({
            is_active: Boolean(payload.is_active),
            updated_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
          .eq("govt_org_id", org.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "update_employee": {
        const { data, error } = await supabase
          .from("govt_employees")
          .update({
            full_name: payload.full_name,
            phone: payload.phone,
            designation: payload.designation,
            role: payload.role,
            district: payload.district,
            block: payload.block,
            reporting_officer: payload.reporting_officer,
            updated_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
          .eq("govt_org_id", org.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "send_password_reset": {
        const { error } = await supabase.auth.resetPasswordForEmail(
          String(payload.email || "").trim().toLowerCase()
        );
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_task": {
        const task_code = `TSK-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const { data: emp } = await supabase
          .from("govt_employees")
          .select("id, full_name, role, district, block")
          .eq("id", payload.employee_id)
          .eq("govt_org_id", org.id)
          .single();

        if (!emp) {
          return NextResponse.json({ error: "Selected employee not found." }, { status: 404 });
        }

        const { data: task, error } = await supabase
          .from("field_tasks")
          .insert({
            task_code,
            govt_org_id: org.id,
            assigned_to_employee_id: emp.id,
            assigned_to_name: emp.full_name,
            assigned_role: emp.role,
            institution_org_id: payload.institution_org_id || null,
            institution_name: payload.institution_name,
            institution_type: payload.institution_type || "Educational Institution",
            district: payload.district || emp.district,
            block: payload.block || emp.block || "",
            address: payload.address || "",
            contact_person: payload.contact_person || "",
            task_type: payload.task_type || "Field Visit",
            priority: payload.priority || "Normal",
            deadline: payload.deadline || null,
            instructions: payload.instructions || "",
            status: "Assigned",
            created_by: org.org_name,
          })
          .select()
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: org.id,
            recipient_role: "Government Department",
            title: `Task Assigned: ${task_code}`,
            message: `${emp.full_name} (${emp.role}) assigned ${payload.task_type} at ${payload.institution_name}.`,
            target_tab: "field-operations",
            actor_name: org.org_name,
          },
        ]);

        return NextResponse.json({ data: task }, { status: 201 });
      }

      case "update_task_status": {
        const { data, error } = await supabase
          .from("field_tasks")
          .update({
            status: payload.status,
            updated_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
          .eq("govt_org_id", org.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "review_field_report": {
        const { data: rep, error } = await supabase
          .from("field_visit_reports")
          .update({
            review_status: payload.review_status,
            reviewer_remarks: payload.reviewer_remarks || "",
          })
          .eq("id", payload.id)
          .eq("govt_org_id", org.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        if (rep?.task_id) {
          await supabase
            .from("field_tasks")
            .update({
              status: payload.review_status === "Approved" ? "Approved" : "Rejected",
              updated_at: new Date().toISOString(),
            })
            .eq("id", rep.task_id);
        }
        return NextResponse.json({ data: rep });
      }

      case "update_inspection_action": {
        const { data, error } = await supabase
          .from("inspection_reports")
          .update({
            corrective_action: payload.corrective_action || "",
            review_status: payload.review_status || "Action Taken",
          })
          .eq("id", payload.id)
          .eq("govt_org_id", org.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "create_awareness_content": {
        const { data, error } = await supabase
          .from("awareness_content")
          .insert({
            title: payload.title,
            category: payload.category || "Basics",
            language: payload.language || "English",
            summary: payload.summary || "",
            body: payload.body || "",
            media_url: payload.media_url || "",
            is_published: true,
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data }, { status: 201 });
      }

      case "toggle_awareness_publish": {
        const { data, error } = await supabase
          .from("awareness_content")
          .update({ is_published: Boolean(payload.is_published) })
          .eq("id", payload.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}

