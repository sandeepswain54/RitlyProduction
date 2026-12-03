export type CompanyRole =
  | "Company Admin"
  | "Production Manager"
  | "Inventory Manager"
  | "Order Manager"
  | "Dispatch Manager"
  | "Quality Manager"
  | "Finance / Reports Manager";

export interface BatchHistoryRecord {
  id: string;
  company_id: string;
  batch_id: string;
  batch_no: string;
  action: string;
  details: string;
  performed_by: string;
  created_at: string;
}

export interface ContractRecord {
  id: string;
  company_id: string;
  contract_number: string;
  buyer_name: string;
  buyer_type: string;
  contract_type: string;
  start_date: string;
  end_date: string;
  products_covered: string;
  agreed_quantity: number;
  unit_price: number;
  total_value: number;
  payment_terms: string;
  delivery_conditions: string;
  document_url: string;
  status: "Active" | "Expiring Soon" | "Expired" | "Draft" | "Terminated";
  created_at: string;
}

export interface StockMovementRecord {
  id: string;
  company_id: string;
  product_id: string | null;
  batch_id: string | null;
  batch_no: string;
  product_name: string;
  transaction_type:
    | "Production Receipt"
    | "Order Reservation"
    | "Dispatch"
    | "Delivery Confirmation"
    | "Return"
    | "Stock Transfer"
    | "Damage Adjustment"
    | "Expiry Adjustment"
    | "Manual Correction";
  quantity: number;
  reference_number: string;
  remarks: string;
  performed_by: string;
  created_at: string;
}

export interface QualityInspectionRecord {
  id: string;
  company_id: string;
  batch_id: string;
  batch_no: string;
  product_name: string;
  test_type: string;
  testing_lab: string;
  inspection_date: string;
  test_parameters: string;
  expected_spec: string;
  actual_result: string;
  result: "Pass" | "Fail" | "In Progress";
  quality_officer: string;
  remarks: string;
  report_url: string;
  created_at: string;
}

export interface ComplianceDocumentRecord {
  id: string;
  company_id: string;
  title: string;
  doc_type: string;
  license_no: string;
  issued_date: string | null;
  expiry_date: string | null;
  file_url: string;
  status: "Active" | "Expiring Soon" | "Expired";
  created_at: string;
}

export interface ManufacturingUnitRecord {
  id: string;
  company_id: string;
  unit_name: string;
  unit_address: string;
  capacity_per_month: number;
  products_manufactured: string;
  operational_status: "Operational" | "Maintenance" | "Inactive";
  contact_details: string;
  created_at: string;
}

export interface CompanyUserRecord {
  id: string;
  company_id: string;
  full_name: string;
  email: string;
  role: CompanyRole;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
}

export interface ApiIntegrationRecord {
  id: string;
  company_id: string;
  name: string;
  system_type: string;
  key_prefix: string;
  status: "Active" | "Revoked";
  last_used_at: string | null;
  created_at: string;
}

export interface ApiSyncLogRecord {
  id: string;
  company_id: string;
  integration_id: string | null;
  endpoint: string;
  status_code: number;
  summary: string;
  created_at: string;
}

export interface ExtendedProductRecord {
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
  material?: string;
  dimensions?: string;
  absorbency?: string;
  units_per_packet?: number;
  packets_per_carton?: number;
  image_url?: string;
  created_at: string;
}

export interface ExtendedBatchRecord {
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
  pack_size?: number;
  total_units?: number;
  document_url?: string;
  remarks?: string;
  qr_token?: string;
  qr_url?: string;
  qr_status?: string;
  qr_generated_at?: string;
  created_at: string;
}

