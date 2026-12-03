import { NextResponse } from "next/server";
import { getAdminSession, getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();
  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const batchNo = searchParams.get("batchNo")?.trim() || "";
  const qrToken = searchParams.get("qrToken")?.trim() || "";
  const manufacturer = searchParams.get("manufacturer")?.trim() || "";
  const product = searchParams.get("product")?.trim() || "";
  const district = searchParams.get("district")?.trim() || "";
  const fromDate = searchParams.get("from")?.trim() || "";
  const toDate = searchParams.get("to")?.trim() || "";

  const supabase = await createClient();

  let sessionOrg: { org_name: string; org_type: string } | null = null;
  if (orgSession) {
    const { data: orgRow } = await supabase
      .from("organizations")
      .select("org_name, org_type")
      .eq("id", orgSession.orgId)
      .maybeSingle();
    sessionOrg = orgRow;
  }

  let batchQuery = supabase
    .from("batches")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (orgSession && sessionOrg?.org_type === "Company / Manufacturer") {
    batchQuery = batchQuery.eq("company_id", orgSession.orgId);
  }
  if (batchNo) {
    batchQuery = batchQuery.ilike("batch_no", `%${batchNo}%`);
  }
  if (qrToken) {
    batchQuery = batchQuery.or(`qr_token.eq.${qrToken},batch_no.eq.${qrToken}`);
  }
  if (product) {
    batchQuery = batchQuery.ilike("product_name", `%${product}%`);
  }
  if (fromDate) {
    batchQuery = batchQuery.gte("mfg_date", fromDate);
  }
  if (toDate) {
    batchQuery = batchQuery.lte("mfg_date", toDate);
  }

  const [batchesRes, orgsRes, eventsRes, scansRes] = await Promise.all([
    batchQuery,
    supabase.from("organizations").select("id, org_name, org_type, district, state"),
    supabase
      .from("batch_journey_events")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(500),
    supabase
      .from("batch_scan_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const orgMap = new Map(
    (orgsRes.data ?? []).map((o) => [o.id as string, o])
  );

  let batches = (batchesRes.data ?? []).map((b) => {
    const mfgOrg = orgMap.get(b.company_id as string);
    return {
      ...b,
      manufacturer_name: mfgOrg?.org_name || "Registered Manufacturer",
      manufacturer_district: mfgOrg?.district || "",
      manufacturer_state: mfgOrg?.state || "",
    };
  });

  if (manufacturer) {
    const q = manufacturer.toLowerCase();
    batches = batches.filter((b) =>
      b.manufacturer_name.toLowerCase().includes(q)
    );
  }

  const events = (eventsRes.data ?? []).filter((ev) => {
    if (!district) return true;
    return String(ev.district || ev.location || "")
      .toLowerCase()
      .includes(district.toLowerCase());
  });

  return NextResponse.json({
    batches,
    events,
    scanLogs: scansRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();
  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, payload = {} } = body as {
      action: string;
      payload: Record<string, unknown>;
    };
    const supabase = await createClient();

    if (action === "record_event") {
      let orgMeta: { org_name: string; org_type: string } | null = null;
      if (orgSession) {
        const { data: orgRow } = await supabase
          .from("organizations")
          .select("org_name, org_type")
          .eq("id", orgSession.orgId)
          .maybeSingle();
        orgMeta = orgRow;
      }

      const { data, error } = await supabase.rpc("record_batch_qr_action", {
        p_qr_token: String(payload.qr_token || payload.batch_no || ""),
        p_event_type: String(payload.event_type || "QR_SCANNED"),
        p_org_id: orgSession?.orgId || null,
        p_org_name: orgMeta?.org_name || "Government Portal",
        p_org_type: orgMeta?.org_type || "Government Department",
        p_actor_id: null,
        p_actor_name: orgSession?.email || "Admin",
        p_actor_role: orgMeta?.org_type || "Admin",
        p_location: String(payload.location || ""),
        p_district: String(payload.district || ""),
        p_quantity: Number(payload.quantity || 0),
        p_discrepancy_qty: Number(payload.discrepancy_qty || 0),
        p_reference_code: String(payload.reference_code || ""),
        p_notes: String(payload.notes || ""),
        p_idempotency_key: String(payload.idempotency_key || ""),
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json(data);
    }

    if (action === "ensure_batch_qr") {
      const batchId = String(payload.batch_id || "");
      const { data: batch } = await supabase
        .from("batches")
        .select("*")
        .eq("id", batchId)
        .single();
      if (!batch) {
        return NextResponse.json({ error: "Batch not found." }, { status: 404 });
      }
      const token =
        batch.qr_token ||
        `${batch.batch_no.replace(/[^A-Z0-9]/gi, "")}-${Math.random()
          .toString(36)
          .slice(2, 10)
          .toUpperCase()}`;
      const qrUrl = `/verify/batch/${token}`;

      const { data: updated, error } = await supabase
        .from("batches")
        .update({
          qr_token: token,
          qr_url: qrUrl,
          qr_status: batch.qr_status || "Active",
          qr_generated_at: batch.qr_generated_at || new Date().toISOString(),
        })
        .eq("id", batchId)
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      return NextResponse.json({ ok: true, batch: updated });
    }

    return NextResponse.json({ error: "Unknown traceability action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process traceability action." },
      { status: 500 }
    );
  }
}

