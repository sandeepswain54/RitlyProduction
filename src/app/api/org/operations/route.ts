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

export async function GET(req: Request) {
  const session = await getOrgSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const orgType = searchParams.get("orgType") || "institution";
  const orgId = session.orgId;
  const supabase = await createClient();

  const [empRes, tasksRes] = await Promise.all([
    supabase
      .from("org_employees")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false }),
    supabase
      .from("org_operational_tasks")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false }),
  ]);

  if (orgType === "institution") {
    const [hostels, inv, dist, aware] = await Promise.all([
      supabase.from("institution_hostels").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("institution_inventory").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("institution_distribution_records").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("institution_awareness_activities").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
    ]);
    return NextResponse.json({
      employees: empRes.data ?? [],
      tasks: tasksRes.data ?? [],
      hostels: hostels.data ?? [],
      instInventory: inv.data ?? [],
      distributions: dist.data ?? [],
      awareness: aware.data ?? [],
    });
  }

  if (orgType === "warehouse") {
    const [receipts, adjustments, picking] = await Promise.all([
      supabase.from("warehouse_receipts").select("*").eq("warehouse_org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("warehouse_stock_adjustments").select("*").eq("warehouse_org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("picking_tasks").select("*").eq("warehouse_org_id", orgId).order("created_at", { ascending: false }),
    ]);
    return NextResponse.json({
      employees: empRes.data ?? [],
      tasks: tasksRes.data ?? [],
      receipts: receipts.data ?? [],
      adjustments: adjustments.data ?? [],
      pickingTasks: picking.data ?? [],
    });
  }

  if (orgType === "ngo") {
    const [ben, dist, short, sess, surv, resp] = await Promise.all([
      supabase.from("ngo_beneficiaries").select("id, beneficiary_code, age_group, category, village, block, consent_given, created_at").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("ngo_distribution_records").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("ngo_shortage_requests").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("awareness_sessions").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("surveys").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("survey_responses").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
    ]);
    return NextResponse.json({
      employees: empRes.data ?? [],
      tasks: tasksRes.data ?? [],
      ngoBeneficiaries: ben.data ?? [],
      ngoDistributions: dist.data ?? [],
      ngoShortageRequests: short.data ?? [],
      awarenessSessions: sess.data ?? [],
      surveys: surv.data ?? [],
      surveyResponses: resp.data ?? [],
    });
  }

  if (orgType === "healthcare") {
    const [fac, inv, rec, iss, adj, insp, sess] = await Promise.all([
      supabase.from("facilities").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
      supabase.from("healthcare_inventory").select("*").eq("org_id", orgId).order("updated_at", { ascending: false }),
      supabase.from("healthcare_stock_receipts").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("healthcare_stock_issues").select("id, issue_code, facility_name, employee_name, patient_category, distribution_purpose, product_name, batch_no, quantity, follow_up_date, created_at").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("healthcare_stock_adjustments").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(50),
      supabase.from("healthcare_inspections").select("*").eq("org_id", orgId).order("created_at", { ascending: false }).limit(100),
      supabase.from("awareness_sessions").select("*").eq("org_id", orgId).order("created_at", { ascending: false }),
    ]);
    return NextResponse.json({
      employees: empRes.data ?? [],
      tasks: tasksRes.data ?? [],
      facilities: fac.data ?? [],
      hcInventory: inv.data ?? [],
      hcReceipts: rec.data ?? [],
      hcIssues: iss.data ?? [],
      hcAdjustments: adj.data ?? [],
      hcInspections: insp.data ?? [],
      awarenessSessions: sess.data ?? [],
    });
  }

  const [trips, deliveries] = await Promise.all([
    supabase.from("logistics_trips").select("*").eq("logistics_org_id", orgId).order("created_at", { ascending: false }),
    supabase.from("delivery_confirmations").select("*").eq("logistics_org_id", orgId).order("created_at", { ascending: false }),
  ]);
  return NextResponse.json({
    employees: empRes.data ?? [],
    tasks: tasksRes.data ?? [],
    trips: trips.data ?? [],
    deliveries: deliveries.data ?? [],
  });
}

export async function POST(req: Request) {
  const session = await getOrgSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orgId = session.orgId;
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
        const orgType = String(payload.org_type || "institution");

        if (!email || !fullName || !employeeId || !role) {
          return NextResponse.json(
            { error: "Full name, employee ID, email, and role are required." },
            { status: 400 }
          );
        }

        const adminClient = getServiceClient();
        let authUserId: string | null = null;

        if (adminClient) {
          const { data: created, error: authErr } = await adminClient.auth.admin.createUser({
            email,
            password: password || `Ritly@${Math.floor(100000 + Math.random() * 900000)}`,
            email_confirm: true,
            user_metadata: { full_name: fullName, role, org_type: orgType, org_id: orgId },
          });
          if (authErr) return NextResponse.json({ error: authErr.message }, { status: 400 });
          authUserId = created.user?.id ?? null;
        } else {
          if (!password || password.length < 6) {
            return NextResponse.json(
              { error: "Password (min 6 chars) is required when SUPABASE_SERVICE_ROLE_KEY is not set." },
              { status: 400 }
            );
          }
          const { data: signedUp, error: signErr } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, role, org_type: orgType, org_id: orgId } },
          });
          if (signErr) return NextResponse.json({ error: signErr.message }, { status: 400 });
          authUserId = signedUp.user?.id ?? null;
        }

        const { data: emp, error: empErr } = await supabase
          .from("org_employees")
          .insert({
            auth_user_id: authUserId,
            org_id: orgId,
            org_type: orgType,
            employee_id: employeeId,
            full_name: fullName,
            email,
            phone: String(payload.phone || ""),
            designation: String(payload.designation || role),
            role,
            department_unit: String(payload.department_unit || ""),
            assigned_location: String(payload.assigned_location || ""),
            reporting_manager: String(payload.reporting_manager || "Organization Admin"),
            joining_date: String(payload.joining_date || new Date().toISOString().slice(0, 10)),
            district: String(payload.district || ""),
            block: String(payload.block || ""),
            village: String(payload.village || ""),
            operational_area: String(payload.operational_area || ""),
            permissions: Array.isArray(payload.permissions) ? payload.permissions : [],
            is_active: true,
          })
          .select()
          .single();

        if (empErr) return NextResponse.json({ error: empErr.message }, { status: 400 });
        return NextResponse.json({ ok: true, employee: emp });
      }

      case "toggle_employee_active": {
        const { error } = await supabase
          .from("org_employees")
          .update({ is_active: Boolean(payload.is_active) })
          .eq("id", payload.id)
          .eq("org_id", orgId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "update_employee": {
        const { error } = await supabase
          .from("org_employees")
          .update({
            full_name: String(payload.full_name || ""),
            phone: String(payload.phone || ""),
            role: String(payload.role || ""),
            designation: String(payload.designation || payload.role || ""),
            assigned_location: String(payload.assigned_location || ""),
            district: String(payload.district || ""),
            block: String(payload.block || ""),
            village: String(payload.village || ""),
            operational_area: String(payload.operational_area || ""),
          })
          .eq("id", payload.id)
          .eq("org_id", orgId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_facility": {
        const code = String(payload.facility_code || `FAC-${Math.floor(100 + Math.random() * 899)}`);
        const { error } = await supabase.from("facilities").insert({
          org_id: orgId,
          facility_code: code,
          facility_name: String(payload.facility_name || ""),
          facility_type: String(payload.facility_type || "PHC"),
          district: String(payload.district || ""),
          block: String(payload.block || ""),
          address: String(payload.address || ""),
          incharge_name: String(payload.incharge_name || ""),
          phone: String(payload.phone || ""),
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_survey": {
        const code = `SRV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { error } = await supabase.from("surveys").insert({
          survey_code: code,
          org_id: orgId,
          title: String(payload.title || "Community Needs Survey"),
          target_area: String(payload.target_area || ""),
          assigned_to_employee_id: payload.assigned_to_employee_id || null,
          status: "Active",
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "update_shortage_status": {
        const { error } = await supabase
          .from("ngo_shortage_requests")
          .update({ status: String(payload.status || "Approved") })
          .eq("id", payload.id)
          .eq("org_id", orgId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "send_password_reset": {
        const email = String(payload.email || "").trim().toLowerCase();
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_task": {
        const { data: emp } = await supabase
          .from("org_employees")
          .select("id, full_name, org_type")
          .eq("id", payload.assigned_to_employee_id)
          .eq("org_id", orgId)
          .single();
        if (!emp) return NextResponse.json({ error: "Employee not found." }, { status: 404 });

        const code = `TSK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { error } = await supabase.from("org_operational_tasks").insert({
          task_code: code,
          org_id: orgId,
          org_type: emp.org_type,
          assigned_to_employee_id: emp.id,
          assigned_to_name: emp.full_name,
          task_type: String(payload.task_type || "Operational Task"),
          title: String(payload.title || "Assigned Task"),
          reference_no: String(payload.reference_no || ""),
          location: String(payload.location || ""),
          target_qty: Number(payload.target_qty || 0),
          due_date: payload.due_date || null,
          instructions: String(payload.instructions || ""),
          status: "Assigned",
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: orgId,
            recipient_role: emp.org_type,
            title: `Task Assigned: ${code}`,
            message: `${emp.full_name} assigned "${payload.title || "Assigned Task"}" (${payload.location || "Location TBD"}).`,
            target_tab: "employees",
            actor_name: session.email,
          },
        ]);

        return NextResponse.json({ ok: true });
      }

      case "create_hostel": {
        const { error } = await supabase.from("institution_hostels").insert({
          org_id: orgId,
          hostel_name: String(payload.hostel_name || ""),
          warden_name: String(payload.warden_name || ""),
          capacity: Number(payload.capacity || 0),
          allocated_stock: Number(payload.allocated_stock || 0),
          available_stock: Number(payload.allocated_stock || 0),
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      case "create_picking_task": {
        const { data: emp } = await supabase
          .from("org_employees")
          .select("id, full_name")
          .eq("id", payload.assigned_to_employee_id)
          .eq("org_id", orgId)
          .single();
        const pickCode = `PCK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { error } = await supabase.from("picking_tasks").insert({
          pick_code: pickCode,
          warehouse_org_id: orgId,
          assigned_to_employee_id: emp?.id || null,
          assigned_to_name: emp?.full_name || "Picker",
          destination_name: String(payload.destination_name || ""),
          product_name: String(payload.product_name || ""),
          batch_no: String(payload.batch_no || ""),
          storage_location: String(payload.storage_location || "Zone A / Rack 01"),
          requested_qty: Number(payload.requested_qty || 0),
          status: "Assigned",
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: orgId,
            recipient_role: "Warehouse",
            title: `Picking Task Assigned: ${pickCode}`,
            message: `${emp?.full_name || "Picker"} assigned ${payload.product_name} (${payload.requested_qty} packs) for ${payload.destination_name}.`,
            target_tab: "employees",
            actor_name: session.email,
          },
        ]);

        return NextResponse.json({ ok: true });
      }

      case "create_trip": {
        const { data: driver } = await supabase
          .from("org_employees")
          .select("id, full_name")
          .eq("id", payload.driver_employee_id)
          .eq("org_id", orgId)
          .maybeSingle();
        const { data: agent } = await supabase
          .from("org_employees")
          .select("id, full_name")
          .eq("id", payload.agent_employee_id)
          .eq("org_id", orgId)
          .maybeSingle();
        const tripNo = `TRP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
        const { error } = await supabase.from("logistics_trips").insert({
          trip_no: tripNo,
          logistics_org_id: orgId,
          dispatch_no: String(payload.dispatch_no || ""),
          pickup_warehouse: String(payload.pickup_warehouse || "Central Warehouse"),
          destination_name: String(payload.destination_name || ""),
          vehicle_no: String(payload.vehicle_no || ""),
          driver_employee_id: driver?.id || null,
          driver_name: driver?.full_name || String(payload.driver_name || ""),
          agent_employee_id: agent?.id || null,
          agent_name: agent?.full_name || "",
          product_name: String(payload.product_name || "Sanitary Pads"),
          batch_no: String(payload.batch_no || ""),
          quantity: Number(payload.quantity || 0),
          status: "Assigned",
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await emitNotifications(supabase, [
          {
            recipient_org_id: orgId,
            recipient_role: "Logistic Partner",
            title: `Trip Assigned: ${tripNo}`,
            message: `${driver?.full_name || "Driver"} assigned ${payload.product_name} (${payload.quantity} packs) to ${payload.destination_name}.`,
            target_tab: "employees",
            actor_name: session.email,
          },
        ]);

        return NextResponse.json({ ok: true });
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

