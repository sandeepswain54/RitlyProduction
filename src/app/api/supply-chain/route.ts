import { NextResponse } from "next/server";
import { getAdminSession, getOrgSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { emitNotifications } from "@/lib/notify";

const DISTRICT_COORDS: Record<string, [number, number]> = {
  Bhubaneswar: [20.2961, 85.8245],
  Cuttack: [20.4625, 85.883],
  Puri: [19.8135, 85.8312],
  Khordha: [20.182, 85.616],
  Balasore: [21.4934, 86.9135],
  Angul: [20.84, 85.1016],
  Sambalpur: [21.4669, 83.9812],
  Berhampur: [19.3149, 84.7941],
  Rourkela: [22.2604, 84.8536],
  Jatni: [20.1604, 85.7069],
};

function getCoords(place: string): [number, number] {
  for (const [key, coords] of Object.entries(DISTRICT_COORDS)) {
    if (place.toLowerCase().includes(key.toLowerCase())) {
      return coords;
    }
  }
  return [20.2961, 85.8245];
}

export async function GET() {
  const orgSession = await getOrgSession();
  const adminSession = await getAdminSession();

  if (!orgSession && !adminSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();

  const [
    productsRes,
    batchesRes,
    posRes,
    warehouseStockRes,
    requestsRes,
    shipmentsRes,
    fleetRes,
    beneficiaryRes,
    consultationsRes,
    grievancesRes,
    partnersRes,
    contractsRes,
  ] = await Promise.all([
    supabase.from("products").select("*").order("created_at", { ascending: false }),
    supabase.from("batches").select("*").order("created_at", { ascending: false }),
    supabase.from("purchase_orders").select("*").order("created_at", { ascending: false }),
    supabase.from("warehouse_stock").select("*").order("created_at", { ascending: false }),
    supabase.from("supply_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("shipments").select("*").order("created_at", { ascending: false }),
    supabase.from("fleet_vehicles").select("*").order("created_at", { ascending: false }),
    supabase.from("beneficiary_logs").select("*").order("created_at", { ascending: false }),
    supabase.from("consultations").select("*").order("created_at", { ascending: false }),
    supabase.from("grievances").select("*").order("created_at", { ascending: false }),
    supabase
      .from("organizations")
      .select("id, org_name, org_type, district, state, status, registration_no, contact_person, phone")
      .eq("status", "approved"),
    supabase.from("contracts").select("*").order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    products: productsRes.data ?? [],
    batches: batchesRes.data ?? [],
    purchaseOrders: posRes.data ?? [],
    warehouseStock: warehouseStockRes.data ?? [],
    supplyRequests: requestsRes.data ?? [],
    shipments: shipmentsRes.data ?? [],
    fleetVehicles: fleetRes.data ?? [],
    beneficiaryLogs: beneficiaryRes.data ?? [],
    consultations: consultationsRes.data ?? [],
    grievances: grievancesRes.data ?? [],
    partners: partnersRes.data ?? [],
    contracts: contractsRes.data ?? [],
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
    const { action, payload } = body;
    const supabase = await createClient();
    const actorOrgId = orgSession?.orgId || payload?.org_id;

    switch (action) {
      case "add_product": {
        const { data, error } = await supabase
          .from("products")
          .insert({
            org_id: actorOrgId,
            sku: payload.sku,
            name: payload.name,
            category: payload.category || "Sanitary Pads",
            product_type: payload.product_type || "Disposable",
            brand: payload.brand || "Ritly Care",
            pack_size: Number(payload.pack_size || 6),
            unit: payload.unit || "Packet",
            description: payload.description || "",
            status: "Active",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_batch": {
        const qty = Number(payload.quantity || 0);
        const { data, error } = await supabase
          .from("batches")
          .insert({
            org_id: actorOrgId,
            product_id: payload.product_id || null,
            product_name: payload.product_name,
            batch_no: payload.batch_no,
            mfg_date: payload.mfg_date,
            expiry_date: payload.expiry_date,
            quantity: qty,
            available_qty: qty,
            dispatched_qty: 0,
            unit_location: payload.unit_location || "Odisha Unit 01",
            quality_status: payload.quality_status || "Approved",
            status: "Active",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "import_batches": {
        const rows = Array.isArray(payload.rows) ? payload.rows : [];
        if (rows.length === 0) {
          return NextResponse.json({ error: "No valid rows found in file." }, { status: 400 });
        }
        const formatted = rows.map((r: Record<string, unknown>) => {
          const qty = Number(r.quantity || r.Quantity || 1000);
          return {
            org_id: actorOrgId,
            product_name: String(r.product_name || r.Product || "Sanitary Pads"),
            batch_no: String(r.batch_no || r.BatchNo || `IMP-${Math.floor(1000 + Math.random() * 9000)}`),
            mfg_date: String(r.mfg_date || r.MfgDate || new Date().toISOString().slice(0, 10)),
            expiry_date: String(
              r.expiry_date ||
                r.ExpiryDate ||
                new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10)
            ),
            quantity: qty,
            available_qty: qty,
            dispatched_qty: 0,
            unit_location: String(r.location || r.Location || "Imported Stock"),
            quality_status: "Approved",
            status: "Active",
          };
        });
        const { data, error } = await supabase.from("batches").insert(formatted).select();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "update_batch_quality": {
        const { data, error } = await supabase
          .from("batches")
          .update({ quality_status: payload.quality_status })
          .eq("id", payload.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "create_po": {
        const po_number = `PO-2026-${Math.floor(100 + Math.random() * 899)}`;
        const { data, error } = await supabase
          .from("purchase_orders")
          .insert({
            po_number,
            buyer_org_id: actorOrgId,
            buyer_name: payload.buyer_name,
            buyer_type: payload.buyer_type,
            manufacturer_org_id: payload.manufacturer_org_id || null,
            manufacturer_name: payload.manufacturer_name,
            warehouse_org_id: payload.warehouse_org_id || null,
            warehouse_name: payload.warehouse_name || "Central Warehouse",
            product_name: payload.product_name,
            quantity: Number(payload.quantity),
            order_value: Number(payload.order_value || Number(payload.quantity) * 20),
            fulfillment_pct: 0,
            status: "New",
            expected_delivery:
              payload.expected_delivery ||
              new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await emitNotifications(supabase, [
          {
            recipient_org_id: payload.manufacturer_org_id || null,
            recipient_role: "Company / Manufacturer",
            title: `New Purchase Order: ${po_number}`,
            message: `${payload.buyer_name} ordered ${Number(payload.quantity).toLocaleString("en-IN")} ${payload.product_name}.`,
            target_tab: "orders",
            actor_name: payload.buyer_name,
          },
          {
            recipient_role: "Super Admin",
            title: `Govt PO Created: ${po_number}`,
            message: `${payload.buyer_name} → ${payload.manufacturer_name} (${payload.quantity} pkts).`,
            target_tab: "organization-management",
            actor_name: payload.buyer_name,
          },
        ]);
        return NextResponse.json({ data });
      }

      case "dispatch_po": {
        const shipment_no = `SH-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const [origLat, origLng] = getCoords(payload.origin_name || "Bhubaneswar");
        const [destLat, destLng] = getCoords(payload.destination_name || "Cuttack");

        const { data: shipment, error: shipErr } = await supabase
          .from("shipments")
          .insert({
            shipment_no,
            reference_no: payload.po_number,
            reference_type: "PO",
            origin_name: payload.origin_name,
            origin_lat: origLat,
            origin_lng: origLng,
            destination_name: payload.destination_name,
            dest_lat: destLat,
            dest_lng: destLng,
            destination_org_id: payload.warehouse_org_id || null,
            logistics_org_id: payload.logistics_org_id || null,
            logistics_name: payload.logistics_name || "Assigned Logistics Partner",
            vehicle_no: payload.vehicle_no || "OD-02-AB-1024",
            driver_name: payload.driver_name || "Fleet Driver",
            product_name: payload.product_name,
            quantity: Number(payload.quantity),
            status: "Dispatched",
            expected_delivery:
              payload.expected_delivery ||
              new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
          })
          .select()
          .single();

        if (shipErr) return NextResponse.json({ error: shipErr.message }, { status: 400 });

        await supabase
          .from("purchase_orders")
          .update({ status: "In Transit", fulfillment_pct: 60 })
          .eq("id", payload.po_id);

        await emitNotifications(supabase, [
          {
            recipient_org_id: payload.logistics_org_id || null,
            recipient_role: "Logistic Partner",
            title: `New Shipment Assigned: ${shipment_no}`,
            message: `Pickup ${payload.quantity} ${payload.product_name} from ${payload.origin_name} → ${payload.destination_name}.`,
            target_tab: "shipments",
            actor_name: payload.origin_name,
          },
          {
            recipient_org_id: payload.warehouse_org_id || null,
            recipient_role: "Warehouse",
            title: `Incoming Dispatch: ${shipment_no}`,
            message: `${payload.quantity} ${payload.product_name} dispatched to ${payload.destination_name}.`,
            target_tab: "inward",
            actor_name: payload.origin_name,
          },
        ]);

        return NextResponse.json({ data: shipment });
      }

      case "receive_warehouse_stock": {
        const qty = Number(payload.quantity);
        const { data, error } = await supabase
          .from("warehouse_stock")
          .insert({
            warehouse_org_id: actorOrgId,
            warehouse_name: payload.warehouse_name,
            batch_no: payload.batch_no || `WH-B-${Math.floor(100 + Math.random() * 899)}`,
            product_name: payload.product_name,
            mfg_date: payload.mfg_date || new Date().toISOString().slice(0, 10),
            expiry_date:
              payload.expiry_date ||
              new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10),
            total_qty: qty,
            allocated_qty: 0,
            available_qty: qty,
            aisle_location: payload.aisle_location || "Aisle A-01",
            status: "Available",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "create_supply_request": {
        const prefix =
          payload.requester_type === "NGO"
            ? "NGO"
            : payload.requester_type === "Healthcare Organization"
            ? "HP"
            : "INS";
        const request_no = `${prefix}-2026-${Math.floor(100 + Math.random() * 899)}`;
        const { data, error } = await supabase
          .from("supply_requests")
          .insert({
            request_no,
            requester_org_id: actorOrgId,
            requester_name: payload.requester_name,
            requester_type: payload.requester_type,
            warehouse_org_id: payload.warehouse_org_id || null,
            warehouse_name: payload.warehouse_name || "Central Warehouse",
            product_name: payload.product_name,
            quantity: Number(payload.quantity),
            district: payload.district || "Bhubaneswar",
            status: "Pending",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await emitNotifications(supabase, [
          {
            recipient_org_id: payload.warehouse_org_id || null,
            recipient_role: "Warehouse",
            title: `New Supply Request: ${request_no}`,
            message: `${payload.requester_name} (${payload.requester_type}) requested ${payload.quantity} ${payload.product_name}.`,
            target_tab: "allocation",
            actor_name: payload.requester_name,
          },
          {
            recipient_role: "Government Department",
            title: `Institution Supply Request: ${request_no}`,
            message: `${payload.requester_name} requested ${payload.quantity} ${payload.product_name}.`,
            target_tab: "institutions",
            actor_name: payload.requester_name,
          },
        ]);
        return NextResponse.json({ data });
      }

      case "mark_request_allocated": {
        const { data, error } = await supabase
          .from("supply_requests")
          .update({ status: "Allocated" })
          .eq("id", payload.request_id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await emitNotifications(supabase, [
          {
            recipient_org_id: data.requester_org_id,
            recipient_role: data.requester_type,
            title: `Supply Allocated: ${data.request_no}`,
            message: `Warehouse approved allocation of ${data.quantity} ${data.product_name}.`,
            target_tab: "orders",
            actor_name: data.warehouse_name,
          },
        ]);
        return NextResponse.json({ data });
      }

      case "allocate_and_dispatch_request": {
        const shipment_no = `RTLP-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const [origLat, origLng] = getCoords(payload.warehouse_name || "Bhubaneswar");
        const [destLat, destLng] = getCoords(payload.district || "Cuttack");

        const { data: shipment, error: shipErr } = await supabase
          .from("shipments")
          .insert({
            shipment_no,
            reference_no: payload.request_no,
            reference_type: "SUPPLY_REQUEST",
            origin_name: payload.warehouse_name,
            origin_lat: origLat,
            origin_lng: origLng,
            destination_name: payload.requester_name,
            dest_lat: destLat,
            dest_lng: destLng,
            destination_org_id: payload.requester_org_id,
            logistics_org_id: payload.logistics_org_id || null,
            logistics_name: payload.logistics_name || "Assigned Logistics Partner",
            vehicle_no: payload.vehicle_no || "OD-02-LP-4410",
            driver_name: payload.driver_name || "Assigned Driver",
            product_name: payload.product_name,
            quantity: Number(payload.quantity),
            status: "Dispatched",
            expected_delivery: new Date(Date.now() + 2 * 86400000)
              .toISOString()
              .slice(0, 10),
          })
          .select()
          .single();

        if (shipErr) return NextResponse.json({ error: shipErr.message }, { status: 400 });

        await supabase
          .from("supply_requests")
          .update({ status: "In Transit" })
          .eq("id", payload.request_id);

        await emitNotifications(supabase, [
          {
            recipient_org_id: payload.logistics_org_id || null,
            recipient_role: "Logistic Partner",
            title: `New Delivery Assigned: ${shipment_no}`,
            message: `Deliver ${payload.quantity} ${payload.product_name} from ${payload.warehouse_name} → ${payload.requester_name}.`,
            target_tab: "shipments",
            actor_name: payload.warehouse_name,
          },
          {
            recipient_org_id: payload.requester_org_id || null,
            recipient_role: "Educational Institution",
            title: `Order Dispatched: ${payload.request_no}`,
            message: `Your ${payload.quantity} ${payload.product_name} are on the way via ${shipment_no}.`,
            target_tab: "track",
            actor_name: payload.warehouse_name,
          },
        ]);

        if (payload.stock_id) {
          const { data: stockRow } = await supabase
            .from("warehouse_stock")
            .select("*")
            .eq("id", payload.stock_id)
            .single();
          if (stockRow) {
            const qty = Number(payload.quantity);
            const newAvail = Math.max(0, stockRow.available_qty - qty);
            const newAlloc = stockRow.allocated_qty + qty;
            await supabase
              .from("warehouse_stock")
              .update({
                available_qty: newAvail,
                allocated_qty: newAlloc,
                status: newAvail === 0 ? "Allocated" : "Partially Allocated",
              })
              .eq("id", payload.stock_id);
          }
        }

        return NextResponse.json({ data: shipment });
      }

      case "update_shipment_status": {
        const { data: shipment, error } = await supabase
          .from("shipments")
          .update({
            status: payload.status,
            pod_note: payload.pod_note || "",
            updated_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
          .select()
          .single();

        if (error || !shipment) {
          return NextResponse.json({ error: error?.message || "Update failed" }, { status: 400 });
        }

        // Real-time supply chain cascade when Delivered!
        if (payload.status === "Delivered") {
          if (shipment.reference_type === "PO") {
            await supabase
              .from("purchase_orders")
              .update({ status: "Delivered", fulfillment_pct: 100 })
              .eq("po_number", shipment.reference_no);

            // Auto-credit destination warehouse stock
            await supabase.from("warehouse_stock").insert({
              warehouse_org_id: shipment.destination_org_id || actorOrgId,
              warehouse_name: shipment.destination_name,
              batch_no: `DEL-${shipment.shipment_no.slice(-4)}`,
              product_name: shipment.product_name,
              mfg_date: new Date().toISOString().slice(0, 10),
              expiry_date: new Date(Date.now() + 730 * 86400000)
                .toISOString()
                .slice(0, 10),
              total_qty: shipment.quantity,
              allocated_qty: 0,
              available_qty: shipment.quantity,
              aisle_location: "Receiving Bay 1",
              status: "Available",
            });
          } else if (shipment.reference_type === "SUPPLY_REQUEST") {
            await supabase
              .from("supply_requests")
              .update({ status: "Delivered" })
              .eq("request_no", shipment.reference_no);
          }
        }

        await emitNotifications(supabase, [
          {
            recipient_role: "Government Department",
            title: `Shipment ${payload.status}: ${shipment.shipment_no}`,
            message: `${shipment.quantity} ${shipment.product_name} → ${shipment.destination_name} is now ${payload.status}.`,
            target_tab: "distribution",
            actor_name: shipment.logistics_name,
          },
          {
            recipient_org_id: shipment.destination_org_id || null,
            recipient_role: shipment.reference_type === "PO" ? "Warehouse" : "Educational Institution",
            title: `Delivery ${payload.status}: ${shipment.shipment_no}`,
            message: `${shipment.quantity} ${shipment.product_name} (${shipment.reference_no}) marked ${payload.status}.`,
            target_tab: shipment.reference_type === "PO" ? "inventory" : "track",
            actor_name: shipment.logistics_name,
          },
        ]);

        return NextResponse.json({ data: shipment });
      }

      case "add_fleet_vehicle": {
        const { data, error } = await supabase
          .from("fleet_vehicles")
          .insert({
            org_id: actorOrgId,
            vehicle_no: payload.vehicle_no,
            driver_name: payload.driver_name,
            driver_phone: payload.driver_phone || "",
            route_zone: payload.route_zone || "Central Zone",
            status: payload.status || "In Operation",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_beneficiary_log": {
        const { data, error } = await supabase
          .from("beneficiary_logs")
          .insert({
            org_id: actorOrgId,
            org_type: payload.org_type,
            log_type: payload.log_type || "Distribution",
            title: payload.title,
            beneficiary_count: Number(payload.beneficiary_count || 0),
            product_name: payload.product_name || "Sanitary Pads",
            quantity_used: Number(payload.quantity_used || 0),
            district: payload.district || "Bhubaneswar",
            notes: payload.notes || "",
            log_date: payload.log_date || new Date().toISOString().slice(0, 10),
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_consultation": {
        const visit_id = `CONS-${Math.floor(1000 + Math.random() * 8999)}`;
        const { data, error } = await supabase
          .from("consultations")
          .insert({
            org_id: actorOrgId,
            visit_id,
            patient_age_group: payload.patient_age_group || "15 - 19 yrs",
            service_type: payload.service_type,
            follow_up: Boolean(payload.follow_up),
            notes: payload.notes || "",
            visit_date: payload.visit_date || new Date().toISOString().slice(0, 10),
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_grievance": {
        const { data, error } = await supabase
          .from("grievances")
          .insert({
            org_id: actorOrgId,
            org_name: payload.org_name,
            org_type: payload.org_type,
            subject: payload.subject,
            description: payload.description,
            priority: payload.priority || "Normal",
            status: "Open",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await emitNotifications(supabase, [
          {
            recipient_role: "Super Admin",
            title: `New Grievance: ${payload.subject}`,
            message: `${payload.org_name} (${payload.org_type}) raised a support ticket.`,
            target_tab: "platform-monitoring",
            actor_name: payload.org_name,
          },
        ]);
        return NextResponse.json({ data });
      }

      case "transfer_warehouse_stock": {
        const qty = Number(payload.quantity || 0);
        if (!payload.stock_id || qty <= 0) {
          return NextResponse.json({ error: "Select stock and positive quantity." }, { status: 400 });
        }
        const { data: src } = await supabase
          .from("warehouse_stock")
          .select("*")
          .eq("id", payload.stock_id)
          .single();
        if (!src || src.available_qty < qty) {
          return NextResponse.json({ error: "Insufficient available stock for transfer." }, { status: 400 });
        }
        await supabase
          .from("warehouse_stock")
          .update({
            available_qty: src.available_qty - qty,
            total_qty: src.total_qty - qty,
          })
          .eq("id", src.id);

        const { data: dest, error } = await supabase
          .from("warehouse_stock")
          .insert({
            warehouse_org_id: payload.dest_warehouse_id || src.warehouse_org_id,
            warehouse_name: payload.dest_warehouse_name || "District Warehouse",
            batch_no: src.batch_no,
            product_name: src.product_name,
            mfg_date: src.mfg_date,
            expiry_date: src.expiry_date,
            total_qty: qty,
            allocated_qty: 0,
            available_qty: qty,
            aisle_location: "Transfer Bay",
            status: "Available",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data: dest });
      }

      case "create_govt_contract": {
        const contract_number =
          payload.contract_number?.trim() ||
          `CTR-2026-${Math.floor(100 + Math.random() * 899)}`;
        const agreedQty = Number(payload.agreed_quantity || 0);
        const unitPrice = Number(payload.unit_price || 20);
        const { data, error } = await supabase
          .from("contracts")
          .insert({
            company_id: payload.company_id || actorOrgId,
            contract_number,
            buyer_name: payload.buyer_name,
            buyer_type: "Government",
            contract_type: payload.contract_type || "Annual Supply",
            start_date: payload.start_date,
            end_date: payload.end_date,
            products_covered: payload.products_covered,
            agreed_quantity: agreedQty,
            unit_price: unitPrice,
            total_value: Number(payload.total_value || agreedQty * unitPrice),
            payment_terms: payload.payment_terms || "30 days from delivery",
            delivery_conditions: payload.delivery_conditions || "Warehouse Delivery",
            document_url: payload.document_url || "",
            status: "Active",
          })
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

