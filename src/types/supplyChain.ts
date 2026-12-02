export interface ProductRecord {
  id: string;
  org_id: string;
  sku: string;
  name: string;
  category: string;
  product_type: string;
  brand: string;
  pack_size: number;
  unit: string;
  description: string;
  status: string;
  created_at: string;
}

export interface BatchRecord {
  id: string;
  org_id: string;
  product_id: string | null;
  product_name: string;
  batch_no: string;
  mfg_date: string;
  expiry_date: string;
  quantity: number;
  available_qty: number;
  dispatched_qty: number;
  unit_location: string;
  quality_status: "Approved" | "Under Testing" | "Rejected";
  status: string;
  created_at: string;
}

export interface PurchaseOrderRecord {
  id: string;
  po_number: string;
  buyer_org_id: string;
  buyer_name: string;
  buyer_type: string;
  manufacturer_org_id: string | null;
  manufacturer_name: string;
  warehouse_org_id: string | null;
  warehouse_name: string;
  product_name: string;
  quantity: number;
  order_value: number;
  fulfillment_pct: number;
  status: "New" | "In Progress" | "In Transit" | "Delivered" | "Completed" | "Cancelled";
  expected_delivery: string | null;
  created_at: string;
}

export interface WarehouseStockRecord {
  id: string;
  warehouse_org_id: string;
  warehouse_name: string;
  batch_no: string;
  product_name: string;
  mfg_date: string | null;
  expiry_date: string | null;
  total_qty: number;
  allocated_qty: number;
  available_qty: number;
  aisle_location: string;
  status: string;
  created_at: string;
}

export interface SupplyRequestRecord {
  id: string;
  request_no: string;
  requester_org_id: string;
  requester_name: string;
  requester_type: string;
  warehouse_org_id: string | null;
  warehouse_name: string;
  product_name: string;
  quantity: number;
  district: string;
  status: "Pending" | "Allocated" | "In Transit" | "Delivered" | "Rejected";
  created_at: string;
}

export interface ShipmentRecord {
  id: string;
  shipment_no: string;
  reference_no: string;
  reference_type: "PO" | "SUPPLY_REQUEST";
  origin_name: string;
  origin_lat: number;
  origin_lng: number;
  destination_name: string;
  dest_lat: number;
  dest_lng: number;
  destination_org_id: string | null;
  logistics_org_id: string | null;
  logistics_name: string;
  vehicle_no: string;
  driver_name: string;
  product_name: string;
  quantity: number;
  status: "Dispatched" | "Picked Up" | "In Transit" | "Delivered" | "Delayed";
  pod_note: string;
  expected_delivery: string | null;
  created_at: string;
  updated_at: string;
}

export interface FleetVehicleRecord {
  id: string;
  org_id: string;
  vehicle_no: string;
  driver_name: string;
  driver_phone: string;
  route_zone: string;
  status: "In Operation" | "Maintenance" | "Idle";
  created_at: string;
}

export interface BeneficiaryLogRecord {
  id: string;
  org_id: string;
  org_type: string;
  log_type: string;
  title: string;
  beneficiary_count: number;
  product_name: string;
  quantity_used: number;
  district: string;
  notes: string;
  log_date: string;
  created_at: string;
}

export interface ConsultationRecord {
  id: string;
  org_id: string;
  visit_id: string;
  patient_age_group: string;
  service_type: string;
  follow_up: boolean;
  notes: string;
  visit_date: string;
  created_at: string;
}

export interface GrievanceRecord {
  id: string;
  org_id: string;
  org_name: string;
  org_type: string;
  subject: string;
  description: string;
  priority: string;
  status: "Open" | "In Review" | "Resolved";
  created_at: string;
}

