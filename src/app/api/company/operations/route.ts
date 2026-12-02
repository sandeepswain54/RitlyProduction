import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { emitNotifications } from "@/lib/notify";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createAdminClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET() {
  const session = await getOrgSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.orgId;
  const supabase = await createClient();

  const [empRes, tasksRes, recordsRes, templatesRes, dispatchRes] = await Promise.all([
    supabase
      .from("company_employees")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("production_tasks")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("production_records")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("qc_test_templates")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("dispatch_assignments")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    employees: empRes.data ?? [],
    productionTasks: tasksRes.data ?? [],
    productionRecords: recordsRes.data ?? [],
    qcTemplates: templatesRes.data ?? [],
    dispatchAssignments: dispatchRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const session = await getOrgSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.orgId;
  const supabase = await createClient();

  try {
    const body = await req.json();
    const { action, payload = {} } = body as {
      action: string;
      payload: Record<string, unknown>;
    };

    switch (action) {
      case "create_employee": {
        const email = String(payload.email || "").trim().toLowerCase();
        const password = String(payload.password || "");
        const fullName = String(payload.full_name || "").trim();
        const employeeId = String(payload.employee_id || "").trim();
        const role = String(payload.role || "");

        if (!email || !fullName || !employeeId || !role) {
          return NextResponse.json(
            { error: "Full name, employee ID, email, and role are required." },
            { status: 400 }
          );
        }

        const adminClient = getServiceClient();
        let authUserId: string | null = null;

        if (adminClient) {
          const { data: createdUser, error: authErr } =
            await adminClient.auth.admin.createUser({
              email,
              password: password || `Ritly@${Math.floor(100000 + Math.random() * 900000)}`,
              email_confirm: true,
              user_metadata: { full_name: fullName, role, org_type: "company", company_id: companyId },
            });
          if (authErr) {
            return NextResponse.json({ error: authErr.message }, { status: 400 });
          }
          authUserId = createdUser.user?.id ?? null;
        } else {
          if (!password || password.length < 6) {
            return NextResponse.json(
              { error: "Password (min 6 chars) is required when SUPABASE_SERVICE_ROLE_KEY is not set." },
              { status: 400 }
            );
          }
          const { data: signedUp, error: signUpErr } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, role, org_type: "company", company_id: companyId } },
          });
          if (signUpErr) {
            return NextResponse.json({ error: signUpErr.message }, { status: 400 });
          }
          authUserId = signedUp.user?.id ?? null;
        }

        const { data: emp, error: empErr } = await supabase
          .from("company_employees")
          .insert({
            auth_user_id: authUserId,
            company_id: companyId,
            employee_id: employeeId,
            full_name: fullName,
            email,
            phone: String(payload.phone || ""),
            designation: String(payload.designation || role),
            role,
            manufacturing_unit: String(payload.manufacturing_unit || "Main Plant"),
            joining_date: String(payload.joining_date || new Date().toISOString().slice(0, 10)),
            reporting_manager: String(payload.reporting_manager || "Company Admin"),
            is_active: true,
          })
          .select()
          .single();

        if (empErr) {
          return NextResponse.json({ error: empErr.message }, { status: 400 });
        }

        return NextResponse.json({ ok: true, employee: emp });
      }

      case "update_employee": {
        const { error } = await supabase
          .from("company_employees")
          .update({
            role: payload.role,
            designation: payload.designation,
            manufacturing_unit: payload.manufacturing_unit,
            reporting_manager: payload.reporting_manager,
            phone: payload.phone,
          })
          .eq("id", payload.id)
          .eq("company_id", companyId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "toggle_employee_active": {
        const { error } = await supabase
          .from("company_employees")
          .update({ is_active: Boolean(payload.is_active) })
          .eq("id", payload.id)
          .eq("company_id", companyId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "send_password_reset": {
        const email = String(payload.email || "").trim().toLowerCase();
        if (!email) return NextResponse.json({ error: "Email required." }, { status: 400 });
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_production_task": {
        const { data: emp } = await supabase
          .from("company_employees")
          .select("id, full_name")
          .eq("id", payload.assigned_to_employee_id)
          .eq("company_id", companyId)
          .single();
        if (!emp) return NextResponse.json({ error: "Employee not found." }, { status: 404 });

        const taskCode = `PT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { data: task, error } = await supabase
          .from("production_tasks")
          .insert({
            task_code: taskCode,
            company_id: companyId,
            assigned_to_employee_id: emp.id,
            assigned_to_name: emp.full_name,
            product_id: payload.product_id || null,
            product_name: String(payload.product_name || ""),
            product_code: String(payload.product_code || ""),
            manufacturing_unit: String(payload.manufacturing_unit || "Main Plant"),
            shift: String(payload.shift || "Morning"),
            target_qty: Number(payload.target_qty || 0),
            target_date: payload.target_date || null,
            instructions: String(payload.instructions || ""),
            status: "Assigned",
          })
          .select()
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: companyId,
            recipient_role: "Company / Manufacturer",
            title: `Production Task Assigned: ${taskCode}`,
            message: `${emp.full_name} assigned ${payload.product_name} (${payload.target_qty} packs, ${payload.shift || "Morning"} shift).`,
            target_tab: "production",
            actor_name: session.email,
          },
        ]);

        return NextResponse.json({ ok: true, task });
      }

      case "create_qc_template": {
        const { data: tpl, error } = await supabase
          .from("qc_test_templates")
          .insert({
            company_id: companyId,
            product_id: payload.product_id || null,
            product_name: String(payload.product_name || ""),
            dimensions_spec: String(payload.dimensions_spec || "Standard dimensions & thickness"),
            absorbency_spec: String(payload.absorbency_spec || "ISO absorbency pass"),
            material_spec: String(payload.material_spec || "Medical-grade non-woven"),
            packaging_spec: String(payload.packaging_spec || "Hermetic seal & batch label"),
            visual_spec: String(payload.visual_spec || "Clean surface, no defects"),
            is_active: true,
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true, template: tpl });
      }

      case "create_dispatch_assignment": {
        const { data: emp } = await supabase
          .from("company_employees")
          .select("id, full_name")
          .eq("id", payload.assigned_to_employee_id)
          .eq("company_id", companyId)
          .single();
        if (!emp) return NextResponse.json({ error: "Dispatch Staff not found." }, { status: 404 });

        const code = `DSP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { data: assignment, error } = await supabase
          .from("dispatch_assignments")
          .insert({
            assignment_code: code,
            company_id: companyId,
            assigned_to_employee_id: emp.id,
            assigned_to_name: emp.full_name,
            order_id: payload.order_id || null,
            po_number: String(payload.po_number || ""),
            buyer_name: String(payload.buyer_name || ""),
            product_name: String(payload.product_name || ""),
            requested_qty: Number(payload.requested_qty || 0),
            status: "Assigned",
          })
          .select()
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: companyId,
            recipient_role: "Company / Manufacturer",
            title: `Dispatch Task Assigned: ${code}`,
            message: `${emp.full_name} assigned ${payload.po_number} (${payload.buyer_name}, ${payload.requested_qty} packs).`,
            target_tab: "dispatch",
            actor_name: session.email,
          },
        ]);

        return NextResponse.json({ ok: true, assignment });
      }

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Operation failed" },
      { status: 500 }
    );
  }
}
