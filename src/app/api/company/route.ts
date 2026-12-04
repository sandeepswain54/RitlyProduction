import { NextResponse } from "next/server";
import crypto from "crypto";
import { getOrgSession } from "@/lib/auth";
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
};

function getCoords(place: string): [number, number] {
  for (const [key, coords] of Object.entries(DISTRICT_COORDS)) {
    if (place.toLowerCase().includes(key.toLowerCase())) return coords;
  }
  return [20.2961, 85.8245];
}

export async function GET() {
  const session = await getOrgSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.orgId;
  const supabase = await createClient();

  const [
    companyRes,
    productsRes,
    batchesRes,
    batchHistoryRes,
    ordersRes,
    contractsRes,
    shipmentsRes,
    stockMovementsRes,
    inspectionsRes,
    complianceRes,
    unitsRes,
    usersRes,
    integrationsRes,
    syncLogsRes,
    partnersRes,
  ] = await Promise.all([
    supabase
      .from("organizations")
      .select(
        "id, application_id, org_type, org_name, registration_no, org_level, state, district, address, focus_areas, contact_person, phone, email, gst_number, website, logo_url, status, payment_status, selected_plan"
      )
      .eq("id", companyId)
      .single(),
    supabase
      .from("products")
      .select("*")
      .eq("org_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("batches")
      .select("*")
      .eq("org_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("batch_history")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("purchase_orders")
      .select("*")
      .or(`manufacturer_org_id.eq.${companyId},manufacturer_org_id.is.null,buyer_org_id.eq.${companyId}`)
      .order("created_at", { ascending: false }),
    supabase
      .from("contracts")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("shipments")
      .select("*")
      .eq("reference_type", "PO")
      .order("created_at", { ascending: false }),
    supabase
      .from("stock_movements")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("quality_inspections")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("compliance_documents")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("manufacturing_units")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("company_users")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("api_integrations")
      .select("id, company_id, name, system_type, key_prefix, status, last_used_at, created_at")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false }),
    supabase
      .from("api_sync_logs")
      .select("*")
      .eq("company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("organizations")
      .select("id, org_name, org_type, district, state")
      .eq("status", "approved"),
  ]);

  return NextResponse.json({
    company: companyRes.data ?? null,
    products: productsRes.data ?? [],
    batches: batchesRes.data ?? [],
    batchHistory: batchHistoryRes.data ?? [],
    orders: ordersRes.data ?? [],
    contracts: contractsRes.data ?? [],
    shipments: shipmentsRes.data ?? [],
    stockMovements: stockMovementsRes.data ?? [],
    inspections: inspectionsRes.data ?? [],
    complianceDocs: complianceRes.data ?? [],
    units: unitsRes.data ?? [],
    users: usersRes.data ?? [],
    integrations: integrationsRes.data ?? [],
    syncLogs: syncLogsRes.data ?? [],
    partners: partnersRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const session = await getOrgSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const companyId = session.orgId;
  const supabase = await createClient();

  try {
    const { action, payload } = await request.json();

    switch (action) {
      /* ---------------- PRODUCT CRUD ---------------- */
      case "add_product": {
        if (!payload.name?.trim() || !payload.sku?.trim()) {
          return NextResponse.json(
            { error: "Product Name and SKU are required." },
            { status: 400 }
          );
        }
        const { data, error } = await supabase
          .from("products")
          .insert({
            org_id: companyId,
            sku: payload.sku.trim(),
            name: payload.name.trim(),
            category: payload.category || "Sanitary Pads",
            product_type: payload.product_type || "Disposable",
            brand: payload.brand || "Ritly Care",
            pack_size: Number(payload.pack_size || 6),
            units_per_packet: Number(payload.units_per_packet || payload.pack_size || 6),
            packets_per_carton: Number(payload.packets_per_carton || 40),
            unit: payload.unit || "Packet",
            description: payload.description || "",
            material: payload.material || "",
            dimensions: payload.dimensions || "",
            absorbency: payload.absorbency || "",
            image_url: payload.image_url || "",
            status: payload.status || "Active",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "update_product": {
        const { data, error } = await supabase
          .from("products")
          .update({
            name: payload.name,
            sku: payload.sku,
            category: payload.category,
            product_type: payload.product_type,
            brand: payload.brand,
            pack_size: Number(payload.pack_size || 6),
            units_per_packet: Number(payload.units_per_packet || 6),
            packets_per_carton: Number(payload.packets_per_carton || 40),
            unit: payload.unit,
            description: payload.description,
            material: payload.material,
            dimensions: payload.dimensions,
            absorbency: payload.absorbency,
            image_url: payload.image_url,
            status: payload.status || "Active",
          })
          .eq("id", payload.id)
          .eq("org_id", companyId)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "archive_product": {
        const { data, error } = await supabase
          .from("products")
          .update({ status: payload.status || "Archived" })
          .eq("id", payload.id)
          .eq("org_id", companyId)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "delete_product": {
        const { count } = await supabase
          .from("batches")
          .select("id", { count: "exact", head: true })
          .eq("org_id", companyId)
          .eq("product_id", payload.id);
        if ((count ?? 0) > 0) {
          return NextResponse.json(
            { error: "Cannot delete product with existing batches. Archive it instead." },
            { status: 400 }
          );
        }
        const { error } = await supabase
          .from("products")
          .delete()
          .eq("id", payload.id)
          .eq("org_id", companyId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ ok: true });
      }

      /* ---------------- BATCH CRUD & HISTORY ---------------- */
      case "register_batch": {
        const qty = Number(payload.quantity || 0);
        const packSize = Number(payload.pack_size || 6);
        if (qty <= 0) {
          return NextResponse.json({ error: "Quantity must be greater than 0." }, { status: 400 });
        }
        if (new Date(payload.mfg_date) > new Date(payload.expiry_date)) {
          return NextResponse.json(
            { error: "Manufacturing date cannot be later than expiry date." },
            { status: 400 }
          );
        }

        // Enforce unique batch_no within company
        const { data: dup } = await supabase
          .from("batches")
          .select("id")
          .eq("org_id", companyId)
          .eq("batch_no", payload.batch_no.trim())
          .maybeSingle();
        if (dup) {
          return NextResponse.json(
            { error: `Batch number "${payload.batch_no}" already exists.` },
            { status: 409 }
          );
        }

        const qualityStatus = payload.quality_status || "Under Testing";
        const { data: batch, error } = await supabase
          .from("batches")
          .insert({
            org_id: companyId,
            product_id: payload.product_id || null,
            product_name: payload.product_name,
            batch_no: payload.batch_no.trim(),
            mfg_date: payload.mfg_date,
            expiry_date: payload.expiry_date,
            quantity: qty,
            available_qty: qty,
            dispatched_qty: 0,
            pack_size: packSize,
            total_units: qty * packSize,
            unit_location: payload.unit_location || "Main Plant",
            quality_status: qualityStatus,
            status: qualityStatus === "Approved" ? "Active" : "Under Quality Review",
            document_url: payload.document_url || "",
            remarks: payload.remarks || "",
          })
          .select()
          .single();

        if (error || !batch) {
          return NextResponse.json({ error: error?.message || "Failed to create batch" }, { status: 400 });
        }

        await Promise.all([
          supabase.from("batch_history").insert({
            company_id: companyId,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            action: "Batch Registered",
            details: `Produced ${qty} packets (${qty * packSize} units) at ${batch.unit_location}`,
            performed_by: session.email,
          }),
          supabase.from("batch_journey_events").insert({
            batch_id: batch.id,
            batch_no: batch.batch_no,
            qr_token: batch.qr_token || "",
            event_type: "BATCH_CREATED",
            org_id: companyId,
            org_name: "Manufacturer",
            org_type: "Company / Manufacturer",
            actor_name: session.email,
            actor_role: "Company Admin",
            location: batch.unit_location,
            quantity: qty,
            reference_code: payload.po_number || "",
            notes: `Batch created (${qty} pkts)`,
          }),
          supabase.from("notifications").insert({
            recipient_org_id: companyId,
            recipient_role: "QC Inspector",
            title: `New Batch Ready for QC: ${batch.batch_no}`,
            message: `${qty.toLocaleString("en-IN")} pkts of ${batch.product_name} awaiting QR quality scan.`,
            target_tab: "qc",
            actor_name: session.email,
          }),
          supabase.from("stock_movements").insert({
            company_id: companyId,
            product_id: batch.product_id,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            product_name: batch.product_name,
            transaction_type: "Production Receipt",
            quantity: qty,
            reference_number: batch.batch_no,
            remarks: `Initial production receipt`,
            performed_by: session.email,
          }),
        ]);

        return NextResponse.json({ data: batch });
      }

      case "update_batch": {
        if (new Date(payload.mfg_date) > new Date(payload.expiry_date)) {
          return NextResponse.json(
            { error: "Manufacturing date cannot be later than expiry date." },
            { status: 400 }
          );
        }
        const { data: batch, error } = await supabase
          .from("batches")
          .update({
            mfg_date: payload.mfg_date,
            expiry_date: payload.expiry_date,
            unit_location: payload.unit_location,
            remarks: payload.remarks || "",
            document_url: payload.document_url || "",
          })
          .eq("id", payload.id)
          .eq("org_id", companyId)
          .select()
          .single();

        if (error || !batch) {
          return NextResponse.json({ error: error?.message || "Update failed" }, { status: 400 });
        }

        await supabase.from("batch_history").insert({
          company_id: companyId,
          batch_id: batch.id,
          batch_no: batch.batch_no,
          action: "Batch Edited",
          details: `Updated dates/unit (${batch.unit_location})`,
          performed_by: session.email,
        });

        return NextResponse.json({ data: batch });
      }

      /* ---------------- ORDERS & CONTRACTS ---------------- */
      case "create_internal_order": {
        const po_number = `PO-2026-${Math.floor(1000 + Math.random() * 8999)}`;
        const qty = Number(payload.quantity || 0);
        const unitPrice = Number(payload.unit_price || 20);
        const { data, error } = await supabase
          .from("purchase_orders")
          .insert({
            po_number,
            buyer_org_id: companyId,
            buyer_name: payload.buyer_name,
            buyer_type: payload.buyer_type || "Government",
            manufacturer_org_id: companyId,
            manufacturer_name: payload.manufacturer_name || "Self",
            warehouse_name: payload.warehouse_name || "Central Warehouse",
            product_name: payload.product_name,
            variant: payload.variant || "Standard",
            quantity: qty,
            unit_price: unitPrice,
            order_value: qty * unitPrice,
            delivery_address: payload.delivery_address || "",
            required_delivery_date: payload.required_delivery_date || null,
            contract_id: payload.contract_id || null,
            remarks: payload.remarks || "",
            status: "New",
            fulfillment_pct: 0,
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "update_order_status": {
        const { data, error } = await supabase
          .from("purchase_orders")
          .update({
            status: payload.status,
            remarks: payload.remarks ?? undefined,
          })
          .eq("id", payload.id)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        await emitNotifications(supabase, [
          {
            recipient_org_id: data.buyer_org_id,
            recipient_role: "Government Department",
            title: `Order ${payload.status}: ${data.po_number}`,
            message: `${data.manufacturer_name} updated ${data.po_number} to ${payload.status}.`,
            target_tab: "procurement",
            actor_name: data.manufacturer_name,
          },
        ]);
        return NextResponse.json({ data });
      }

      case "create_contract": {
        const contract_number =
          payload.contract_number?.trim() ||
          `CTR-2026-${Math.floor(100 + Math.random() * 899)}`;
        const agreedQty = Number(payload.agreed_quantity || 0);
        const unitPrice = Number(payload.unit_price || 0);
        const { data, error } = await supabase
          .from("contracts")
          .insert({
            company_id: companyId,
            contract_number,
            buyer_name: payload.buyer_name,
            buyer_type: payload.buyer_type || "Government",
            contract_type: payload.contract_type || "Annual Supply",
            start_date: payload.start_date,
            end_date: payload.end_date,
            products_covered: payload.products_covered,
            agreed_quantity: agreedQty,
            unit_price: unitPrice,
            total_value: Number(payload.total_value || agreedQty * unitPrice),
            payment_terms: payload.payment_terms || "Net 30 Days",
            delivery_conditions: payload.delivery_conditions || "Warehouse Delivery",
            document_url: payload.document_url || "",
            status: "Active",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      /* ---------------- DISPATCH & DELIVERY ---------------- */
      case "create_dispatch": {
        const dispatchQty = Number(payload.quantity || 0);
        if (dispatchQty <= 0) {
          return NextResponse.json({ error: "Dispatch quantity must be positive." }, { status: 400 });
        }

        // Validate Batch rules: exists, belongs to company, Approved, not expired, sufficient stock
        const { data: batch, error: bErr } = await supabase
          .from("batches")
          .select("*")
          .eq("id", payload.batch_id)
          .eq("org_id", companyId)
          .single();

        if (bErr || !batch) {
          return NextResponse.json({ error: "Selected batch not found." }, { status: 404 });
        }
        if (batch.quality_status !== "Approved") {
          return NextResponse.json(
            { error: `Batch ${batch.batch_no} is "${batch.quality_status}". Only Quality-Approved batches can be dispatched.` },
            { status: 400 }
          );
        }
        if (new Date(batch.expiry_date) < new Date(new Date().toISOString().slice(0, 10))) {
          return NextResponse.json(
            { error: `Batch ${batch.batch_no} is expired and cannot be dispatched.` },
            { status: 400 }
          );
        }
        if (dispatchQty > batch.available_qty) {
          return NextResponse.json(
            { error: `Insufficient stock in ${batch.batch_no}. Available: ${batch.available_qty}, Requested: ${dispatchQty}.` },
            { status: 400 }
          );
        }

        // Deduct stock on batch
        const newAvail = batch.available_qty - dispatchQty;
        const newDispatched = batch.dispatched_qty + dispatchQty;
        const newBatchStatus = newAvail === 0 ? "Fully Dispatched" : "Partially Dispatched";

        const { error: updateBatchErr } = await supabase
          .from("batches")
          .update({
            available_qty: newAvail,
            dispatched_qty: newDispatched,
            status: newBatchStatus,
          })
          .eq("id", batch.id)
          .eq("org_id", companyId);

        if (updateBatchErr) {
          return NextResponse.json({ error: updateBatchErr.message }, { status: 400 });
        }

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
            product_name: batch.product_name,
            quantity: dispatchQty,
            status: "Dispatched",
            expected_delivery:
              payload.expected_delivery ||
              new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
          })
          .select()
          .single();

        if (shipErr) {
          return NextResponse.json({ error: shipErr.message }, { status: 400 });
        }

        // Record Stock Movement & Batch History & Update Order Fulfilment
        await Promise.all([
          supabase.from("stock_movements").insert({
            company_id: companyId,
            product_id: batch.product_id,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            product_name: batch.product_name,
            transaction_type: "Dispatch",
            quantity: -dispatchQty,
            reference_number: shipment_no,
            remarks: `Dispatched for ${payload.po_number} to ${payload.destination_name}`,
            performed_by: session.email,
          }),
          supabase.from("batch_history").insert({
            company_id: companyId,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            action: "Dispatched",
            details: `Dispatched ${dispatchQty} packets via ${shipment_no} for ${payload.po_number}`,
            performed_by: session.email,
          }),
          supabase.from("batch_journey_events").insert({
            batch_id: batch.id,
            batch_no: batch.batch_no,
            qr_token: batch.qr_token || "",
            event_type: "DISPATCH_CREATED",
            org_id: companyId,
            org_name: payload.origin_name || "Manufacturer",
            org_type: "Company / Manufacturer",
            actor_name: session.email,
            actor_role: "Company Admin",
            location: payload.destination_name || "",
            quantity: dispatchQty,
            reference_code: shipment_no,
            notes: `Dispatched for ${payload.po_number || "Order"}`,
          }),
        ]);

        // Notify mobile Dispatch Staff
        const { data: dispStaff } = await supabase
          .from("company_employees")
          .select("id, full_name")
          .eq("company_id", companyId)
          .eq("role", "Dispatch Staff")
          .eq("is_active", true)
          .limit(1)
          .maybeSingle();

        if (dispStaff) {
          await supabase.from("dispatch_assignments").insert({
            assignment_code: `DSP-${Date.now().toString().slice(-6)}`,
            company_id: companyId,
            assigned_to_employee_id: dispStaff.id,
            assigned_to_name: dispStaff.full_name,
            order_id: payload.po_id || null,
            po_number: payload.po_number || "",
            buyer_name: payload.destination_name || "Warehouse",
            product_name: batch.product_name,
            requested_qty: dispatchQty,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            vehicle_no: payload.vehicle_no || "",
            driver_name: payload.driver_name || "",
            shipment_id: shipment.id,
            shipment_no,
            status: "Assigned",
          });
        }

        if (payload.po_id) {
          const { data: po } = await supabase
            .from("purchase_orders")
            .select("quantity, fulfillment_pct")
            .eq("id", payload.po_id)
            .single();
          if (po) {
            const addedPct = Math.round((dispatchQty / Math.max(po.quantity, 1)) * 100);
            const nextPct = Math.min(100, (po.fulfillment_pct || 0) + addedPct);
            await supabase
              .from("purchase_orders")
              .update({
                fulfillment_pct: nextPct,
                status: nextPct >= 100 ? "In Transit" : "In Progress",
              })
              .eq("id", payload.po_id);
          }
        }

        await emitNotifications(supabase, [
          {
            recipient_org_id: companyId,
            recipient_role: "Dispatch Staff",
            title: `Dispatch Ready to Scan: ${shipment_no}`,
            message: `Confirm dispatch QR for ${dispatchQty} ${batch.product_name} (Batch ${batch.batch_no}).`,
            target_tab: "dispatch",
            actor_name: session.email,
          },
          {
            recipient_org_id: payload.logistics_org_id || null,
            recipient_role: "Logistic Partner",
            title: `New Shipment Assigned: ${shipment_no}`,
            message: `Pickup ${dispatchQty} ${batch.product_name} from ${payload.origin_name} → ${payload.destination_name}.`,
            target_tab: "shipments",
            actor_name: payload.origin_name,
          },
          {
            recipient_org_id: payload.warehouse_org_id || null,
            recipient_role: "Warehouse",
            title: `Incoming Dispatch: ${shipment_no}`,
            message: `${dispatchQty} ${batch.product_name} dispatched to ${payload.destination_name}.`,
            target_tab: "inward",
            actor_name: payload.origin_name,
          },
          {
            recipient_role: "Government Department",
            title: `PO Dispatched: ${payload.po_number}`,
            message: `${dispatchQty} ${batch.product_name} dispatched via ${shipment_no}.`,
            target_tab: "distribution",
            actor_name: payload.origin_name,
          },
        ]);

        return NextResponse.json({ data: shipment });
      }

      /* ---------------- TRANSACTION-BASED INVENTORY ADJUSTMENT ---------------- */
      case "record_stock_movement": {
        const qty = Number(payload.quantity || 0);
        if (!payload.batch_id || qty === 0) {
          return NextResponse.json({ error: "Select a batch and non-zero quantity." }, { status: 400 });
        }

        const { data: batch } = await supabase
          .from("batches")
          .select("*")
          .eq("id", payload.batch_id)
          .eq("org_id", companyId)
          .single();

        if (!batch) {
          return NextResponse.json({ error: "Batch not found." }, { status: 404 });
        }

        const isDeduction = [
          "Damage Adjustment",
          "Expiry Adjustment",
          "Dispatch",
          "Stock Transfer",
        ].includes(payload.transaction_type);

        const signedQty = isDeduction ? -Math.abs(qty) : Math.abs(qty);
        const nextAvail = batch.available_qty + signedQty;
        if (nextAvail < 0) {
          return NextResponse.json(
            { error: `Adjustment would result in negative stock (Available: ${batch.available_qty}).` },
            { status: 400 }
          );
        }

        await supabase
          .from("batches")
          .update({
            available_qty: nextAvail,
            status:
              payload.transaction_type === "Expiry Adjustment" && nextAvail === 0
                ? "Expired"
                : batch.status,
          })
          .eq("id", batch.id)
          .eq("org_id", companyId);

        const { data: movement, error } = await supabase
          .from("stock_movements")
          .insert({
            company_id: companyId,
            product_id: batch.product_id,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            product_name: batch.product_name,
            transaction_type: payload.transaction_type,
            quantity: signedQty,
            reference_number: payload.reference_number || `ADJ-${Date.now().toString().slice(-4)}`,
            remarks: payload.remarks || "",
            performed_by: session.email,
          })
          .select()
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data: movement });
      }

      /* ---------------- QUALITY & COMPLIANCE ---------------- */
      case "add_quality_inspection": {
        const { data: batch } = await supabase
          .from("batches")
          .select("id, batch_no, product_name")
          .eq("id", payload.batch_id)
          .eq("org_id", companyId)
          .single();
        if (!batch) return NextResponse.json({ error: "Batch not found." }, { status: 404 });

        const { data: insp, error } = await supabase
          .from("quality_inspections")
          .insert({
            company_id: companyId,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            product_name: batch.product_name,
            test_type: payload.test_type,
            testing_lab: payload.testing_lab || "In-House QC Lab",
            inspection_date: payload.inspection_date || new Date().toISOString().slice(0, 10),
            test_parameters: payload.test_parameters || "",
            expected_spec: payload.expected_spec || "",
            actual_result: payload.actual_result || "",
            result: payload.result || "Pass",
            quality_officer: payload.quality_officer || session.email,
            remarks: payload.remarks || "",
            report_url: payload.report_url || "",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        const nextQStatus =
          payload.result === "Pass"
            ? "Approved"
            : payload.result === "Fail"
            ? "Rejected"
            : "Under Testing";

        await Promise.all([
          supabase
            .from("batches")
            .update({
              quality_status: nextQStatus,
              status: nextQStatus === "Approved" ? "Active" : nextQStatus === "Rejected" ? "Rejected" : "Under Quality Review",
            })
            .eq("id", batch.id)
            .eq("org_id", companyId),
          supabase.from("batch_history").insert({
            company_id: companyId,
            batch_id: batch.id,
            batch_no: batch.batch_no,
            action: `Quality Inspection: ${payload.result}`,
            details: `${payload.test_type} at ${payload.testing_lab || "QC Lab"}`,
            performed_by: session.email,
          }),
        ]);

        return NextResponse.json({ data: insp });
      }

      case "add_compliance_doc": {
        const { data, error } = await supabase
          .from("compliance_documents")
          .insert({
            company_id: companyId,
            title: payload.title,
            doc_type: payload.doc_type,
            license_no: payload.license_no || "",
            issued_date: payload.issued_date || null,
            expiry_date: payload.expiry_date || null,
            file_url: payload.file_url || "",
            status: "Active",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      /* ---------------- COMPANY PROFILE, UNITS, USERS, API ---------------- */
      case "update_company_profile": {
        const { data, error } = await supabase
          .from("organizations")
          .update({
            org_name: payload.org_name,
            gst_number: payload.gst_number || "",
            website: payload.website || "",
            address: payload.address,
            state: payload.state,
            district: payload.district,
            phone: payload.phone,
            logo_url: payload.logo_url || "",
          })
          .eq("id", companyId)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_manufacturing_unit": {
        const { data, error } = await supabase
          .from("manufacturing_units")
          .insert({
            company_id: companyId,
            unit_name: payload.unit_name,
            unit_address: payload.unit_address,
            capacity_per_month: Number(payload.capacity_per_month || 100000),
            products_manufactured: payload.products_manufactured || "Sanitary Pads",
            operational_status: payload.operational_status || "Operational",
            contact_details: payload.contact_details || "",
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "add_company_user": {
        const { data, error } = await supabase
          .from("company_users")
          .insert({
            company_id: companyId,
            full_name: payload.full_name,
            email: payload.email.trim().toLowerCase(),
            role: payload.role,
            is_active: true,
          })
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "toggle_company_user": {
        const { data, error } = await supabase
          .from("company_users")
          .update({ is_active: Boolean(payload.is_active) })
          .eq("id", payload.id)
          .eq("company_id", companyId)
          .select()
          .single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data });
      }

      case "create_api_key": {
        const rawKey = `rp_live_${crypto.randomBytes(20).toString("hex")}`;
        const keyPrefix = rawKey.slice(0, 14) + "...";
        const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

        const { data, error } = await supabase
          .from("api_integrations")
          .insert({
            company_id: companyId,
            name: payload.name || "ERP Integration",
            system_type: payload.system_type || "SAP / Tally ERP",
            key_prefix: keyPrefix,
            key_hash: keyHash,
            status: "Active",
          })
          .select("id, company_id, name, system_type, key_prefix, status, created_at")
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ data, rawKey });
      }

      case "revoke_api_key": {
        const { data, error } = await supabase
          .from("api_integrations")
          .update({ status: "Revoked" })
          .eq("id", payload.id)
          .eq("company_id", companyId)
          .select("id, company_id, name, system_type, key_prefix, status, created_at")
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

