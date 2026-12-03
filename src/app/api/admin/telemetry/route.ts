import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const DISTRICT_COORDS: Record<string, [number, number]> = {
  Bhubaneswar: [20.2961, 85.8245],
  Khordha: [20.182, 85.616],
  Cuttack: [20.4625, 85.883],
  Puri: [19.8135, 85.8312],
  Balasore: [21.4934, 86.9135],
  Sambalpur: [21.4669, 83.9812],
  Angul: [20.84, 85.1016],
  Ganjam: [19.315, 84.7941],
  Rourkela: [22.2604, 84.8536],
};

function getCoords(place?: string | null): [number, number] {
  if (!place) return [20.2961, 85.8245];
  for (const [k, coords] of Object.entries(DISTRICT_COORDS)) {
    if (place.toLowerCase().includes(k.toLowerCase())) return coords;
  }
  return [20.2961, 85.8245];
}

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();

  const [
    orgsRes,
    govtEmpRes,
    compEmpRes,
    orgEmpRes,
    batchesRes,
    whStockRes,
    ordersRes,
    shipmentsRes,
    reqRes,
    fieldRepRes,
    inspRepRes,
    qcRes,
    instDistRes,
    grnRes,
    tripsRes,
    delivRes,
    notifRes,
  ] = await Promise.all([
    supabase.from("organizations").select("id, org_name, org_type, district, state, status, is_verified, created_at"),
    supabase.from("govt_employees").select("id, full_name, role, district, is_active"),
    supabase.from("company_employees").select("id, full_name, role, is_active"),
    supabase.from("org_employees").select("id, full_name, role, org_type, is_active"),
    supabase.from("batches").select("id, quantity, available_qty, quality_status"),
    supabase.from("warehouse_stock").select("id, total_qty, available_qty"),
    supabase.from("purchase_orders").select("id, po_number, status, quantity, created_at"),
    supabase.from("shipments").select("*").order("created_at", { ascending: false }).limit(25),
    supabase.from("supply_requests").select("id, status, quantity"),
    supabase.from("field_visit_reports").select("id, report_code, institution_name, employee_name, district, review_status, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("inspection_reports").select("id, inspection_code, institution_name, employee_name, outcome, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("quality_inspections").select("id, batch_no, product_name, result, quality_officer, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("institution_distribution_records").select("id, record_code, product_name, quantity, employee_name, department_or_hostel, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("warehouse_receipts").select("id, grn_no, product_name, received_qty, employee_name, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("logistics_trips").select("id, trip_no, pickup_warehouse, destination_name, status, driver_name, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("delivery_confirmations").select("id, delivery_no, destination_name, delivered_qty, recipient_name, status, created_at").order("created_at", { ascending: false }).limit(10),
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(20),
  ]);

  const orgs = orgsRes.data ?? [];
  const govtEmps = govtEmpRes.data ?? [];
  const compEmps = compEmpRes.data ?? [];
  const orgEmps = orgEmpRes.data ?? [];
  const batches = batchesRes.data ?? [];
  const whStock = whStockRes.data ?? [];
  const orders = ordersRes.data ?? [];
  const shipments = shipmentsRes.data ?? [];
  const reqs = reqRes.data ?? [];

  const totalStaff = govtEmps.length + compEmps.length + orgEmps.length;
  const totalOrgs = orgs.length;
  const institutionsCount = orgs.filter((o) =>
    ["institution", "Educational Institution", "healthcare", "Healthcare"].includes(o.org_type || "")
  ).length;
  const totalProductsTracked =
    batches.reduce((s, b) => s + (b.quantity || 0), 0) +
    whStock.reduce((s, w) => s + (w.total_qty || 0), 0);
  const activePrograms = orders.length + reqs.length;
  const verifiedOrgs = orgs.filter((o) => o.is_verified || o.status === "Approved").length;
  const completionPct = totalOrgs > 0 ? Math.round((verifiedOrgs / totalOrgs) * 1000) / 10 : 100;

  const kpis = [
    { id: "users", label: "Mobile & Portal Staff", value: totalStaff.toLocaleString("en-IN"), icon: "users", tone: "purple" },
    { id: "orgs", label: "Organizations", value: totalOrgs.toLocaleString("en-IN"), icon: "organizations", tone: "blue" },
    { id: "inst", label: "Institutions & Health", value: institutionsCount.toLocaleString("en-IN"), icon: "institutions", tone: "amber" },
    { id: "products", label: "Products Tracked", value: totalProductsTracked.toLocaleString("en-IN"), icon: "products", tone: "green" },
    { id: "programs", label: "Orders & Requests", value: activePrograms.toLocaleString("en-IN"), icon: "programs", tone: "rose" },
    { id: "completion", label: "Org Verification Rate", value: `${completionPct}%`, icon: "completion", tone: "violet" },
  ];

  // Coverage Breakdown by Org Type
  const countByType = (types: string[]) =>
    orgs.filter((o) => types.includes((o.org_type || "").toLowerCase())).length;

  const govtCnt = countByType(["government", "government department"]);
  const compCnt = countByType(["company", "manufacturer", "company / manufacturer"]);
  const instCnt = countByType(["institution", "educational institution"]);
  const whLogCnt = countByType(["warehouse", "logistics", "logistic partner"]);
  const ngoHealthCnt = countByType(["ngo", "healthcare", "healthcare organization"]);
  const denom = Math.max(1, totalOrgs);

  const coverageSlices = [
    { id: "govt", label: "Govt & Nodal", percentage: Math.round((govtCnt / denom) * 100), color: "#7E22CE" },
    { id: "comp", label: "Manufacturers", percentage: Math.round((compCnt / denom) * 100), color: "#A855F7" },
    { id: "inst", label: "Institutions", percentage: Math.round((instCnt / denom) * 100), color: "#EC4899" },
    { id: "whlog", label: "Warehouse & Logistics", percentage: Math.round(((whLogCnt + ngoHealthCnt) / denom) * 100), color: "#F472B6" },
  ];

  // Activity Chart (Live counts across operations)
  const activitySeries = [
    { month: "Orders", productDistribution: Math.max(1, orders.length), surveyResponses: Math.max(1, reqs.length) },
    { month: "Batches", productDistribution: Math.max(1, batches.length), surveyResponses: Math.max(1, (qcRes.data ?? []).length) },
    { month: "Field", productDistribution: Math.max(1, (fieldRepRes.data ?? []).length), surveyResponses: Math.max(1, (inspRepRes.data ?? []).length) },
    { month: "Campus", productDistribution: Math.max(1, (instDistRes.data ?? []).length), surveyResponses: Math.max(1, (grnRes.data ?? []).length) },
    { month: "Trips", productDistribution: Math.max(1, (tripsRes.data ?? []).length), surveyResponses: Math.max(1, (delivRes.data ?? []).length) },
    { month: "Ships", productDistribution: Math.max(1, shipments.length), surveyResponses: Math.max(1, totalStaff) },
  ];

  const uniqueDistricts = new Set(
    orgs.map((o) => (o.district || "").trim()).filter(Boolean)
  ).size;

  const geoMetrics = [
    { id: "districts", value: String(uniqueDistricts || 1), label: "Active Districts" },
    { id: "shipments", value: String(shipments.length), label: "Live Shipments" },
    { id: "staff", value: String(totalStaff), label: "Field & Ops Staff" },
  ];

  const mapMarkers = [
    ...orgs.slice(0, 20).map((o) => {
      const [lat, lng] = getCoords(o.district);
      return {
        id: `org-${o.id}`,
        label: `${o.org_name} (${o.org_type})`,
        lat,
        lng,
        color: o.is_verified ? "#7E22CE" : "#F59E0B",
      };
    }),
    ...shipments.slice(0, 8).flatMap((s) => [
      { id: `sh-o-${s.id}`, label: `Origin: ${s.origin_name}`, lat: s.origin_lat, lng: s.origin_lng, color: "#7E22CE" },
      { id: `sh-d-${s.id}`, label: `Dest: ${s.destination_name}`, lat: s.dest_lat, lng: s.dest_lng, color: "#16A34A" },
    ]),
  ];

  const mapRoutes = shipments.slice(0, 8).map((s) => ({
    from: [s.origin_lat, s.origin_lng] as [number, number],
    to: [s.dest_lat, s.dest_lng] as [number, number],
    label: `${s.shipment_no}: ${s.origin_name} → ${s.destination_name}`,
    color: s.status === "Delivered" ? "#16A34A" : "#7E22CE",
  }));

  // Unified live activity stream
  const liveFeed = [
    ...(fieldRepRes.data ?? []).map((f) => ({
      id: `f-${f.id}`,
      category: "Govt Field",
      title: `${f.report_code} — ${f.institution_name} (${f.district})`,
      detail: `By ${f.employee_name} • Status: ${f.review_status}`,
      created_at: f.created_at,
    })),
    ...(qcRes.data ?? []).map((q) => ({
      id: `q-${q.id}`,
      category: "Company QC",
      title: `Batch ${q.batch_no} (${q.product_name}) — ${q.result}`,
      detail: `Inspector: ${q.quality_officer}`,
      created_at: q.created_at,
    })),
    ...(instDistRes.data ?? []).map((d) => ({
      id: `d-${d.id}`,
      category: "Institution",
      title: `${d.record_code} — ${d.product_name} (${d.quantity} packs)`,
      detail: `By ${d.employee_name} • ${d.department_or_hostel}`,
      created_at: d.created_at,
    })),
    ...(grnRes.data ?? []).map((g) => ({
      id: `g-${g.id}`,
      category: "Warehouse GRN",
      title: `${g.grn_no} — ${g.product_name} (+${g.received_qty})`,
      detail: `Received by ${g.employee_name}`,
      created_at: g.created_at,
    })),
    ...(delivRes.data ?? []).map((dl) => ({
      id: `dl-${dl.id}`,
      category: "Logistics POD",
      title: `${dl.delivery_no} — ${dl.destination_name} (${dl.status})`,
      detail: `Delivered ${dl.delivered_qty} packs • Recipient: ${dl.recipient_name}`,
      created_at: dl.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 15);

  return NextResponse.json({
    kpis,
    totalInstitutions: totalOrgs.toLocaleString("en-IN"),
    coverageSlices,
    activitySeries,
    geoMetrics,
    mapMarkers,
    mapRoutes,
    liveFeed,
    notifications: notifRes.data ?? [],
  });
}
