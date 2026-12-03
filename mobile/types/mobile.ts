export type GovtRole = "District Officer" | "Field Officer" | "Inspection Officer";

export interface GovtEmployee {
  id: string;
  auth_user_id: string | null;
  govt_org_id: string | null;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  designation: string;
  role: GovtRole;
  state: string;
  district: string;
  block: string | null;
  assigned_institutions?: string[];
  reporting_officer: string | null;
  is_active: boolean;
  created_at: string;
}

export type TaskStatus =
  | "Assigned"
  | "Accepted"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Rejected"
  | "Overdue";

export interface FieldTask {
  id: string;
  task_code: string;
  govt_org_id: string | null;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  assigned_role: GovtRole;
  institution_org_id: string | null;
  institution_name: string;
  institution_type: string;
  district: string;
  block: string | null;
  address: string | null;
  contact_person: string | null;
  task_type: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  deadline: string | null;
  instructions: string | null;
  status: TaskStatus;
  created_at: string;
  updated_at?: string;
}

export interface FieldVisitReport {
  id: string;
  report_code: string;
  govt_org_id: string | null;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  institution_org_id: string | null;
  institution_name: string;
  institution_type: string;
  district: string;
  block: string | null;
  visit_at: string;
  product_category: string;
  products_available: boolean;
  available_qty: number;
  distributed_qty: number;
  near_expiry_qty: number;
  expired_qty: number;
  has_shortage: boolean;
  shortage_details: string | null;
  remarks: string | null;
  photo_urls: string[];
  review_status: "Submitted" | "Under Review" | "Approved" | "Rejected" | "Pending";
  reviewer_remarks: string | null;
  created_at: string;
}

export type InspectionOutcome =
  | "Verified"
  | "Discrepancy Found"
  | "Shortage Found"
  | "Further Verification Required";

export interface InspectionReport {
  id: string;
  inspection_code: string;
  govt_org_id: string | null;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  institution_org_id: string | null;
  institution_name: string;
  district: string;
  block: string | null;
  recorded_stock: number;
  verified_stock: number;
  discrepancy: number;
  expiry_status: "Good" | "Near Expiry" | "Expired Found";
  damaged_qty: number;
  register_verified: boolean;
  observations: string | null;
  outcome: InspectionOutcome;
  evidence_urls: string[];
  corrective_action: string | null;
  review_status: "Submitted" | "Reviewed" | "Action Taken" | "Pending" | "Closed";
  created_at: string;
}

export interface AwarenessContent {
  id: string;
  title: string;
  category: string;
  language: string;
  summary: string;
  body: string;
  media_url: string | null;
  is_published: boolean;
  created_at: string;
}

export interface OrganizationItem {
  id: string;
  org_name: string;
  org_type: string;
  district: string | null;
  state: string | null;
  address: string | null;
  contact_person: string | null;
  phone: string | null;
  is_verified?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}


// ============================================================================
// Company / Manufacturer Types (Extension to existing mobile app)
// ============================================================================

export type SelectedOrgType =
  | "government"
  | "company"
  | "institution"
  | "warehouse"
  | "logistics"
  | "ngo"
  | "healthcare";

export type OrgEmployeeRole =
  | "Institution Coordinator"
  | "Hostel Warden"
  | "Distribution Staff"
  | "Receiving Operator"
  | "Inventory Operator"
  | "Picker / Packer"
  | "Dispatch Operator"
  | "Driver"
  | "Delivery Agent"
  | "Fleet Supervisor"
  | "Field Worker"
  | "Health Educator"
  | "Survey Officer"
  | "Healthcare Worker"
  | "Pharmacist / Storekeeper"
  | "Facility Inspector";

export interface OrgEmployee {
  id: string;
  auth_user_id: string | null;
  org_id: string;
  org_type: "institution" | "warehouse" | "logistics" | "ngo" | "healthcare";
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  role: OrgEmployeeRole;
  department_unit: string;
  assigned_location: string;
  district?: string;
  block?: string;
  village?: string;
  operational_area?: string;
  assigned_facility_id?: string | null;
  permissions?: string[];
  reporting_manager: string;
  joining_date: string;
  is_active: boolean;
  created_at: string;
}

export type CompanyRole = "Production Operator" | "QC Inspector" | "Dispatch Staff";

export interface CompanyEmployee {
  id: string;
  auth_user_id: string | null;
  company_id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  designation: string;
  role: CompanyRole;
  manufacturing_unit: string;
  joining_date: string;
  reporting_manager: string;
  is_active: boolean;
  created_at: string;
}

export interface CompanyProduct {
  id: string;
  org_id: string;
  name: string;
  sku: string;
  category: string;
  pack_size: number;
  status: string;
}

export interface CompanyBatch {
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
  pack_size: number;
  total_units: number;
  unit_location: string;
  quality_status: "Under Testing" | "Approved" | "Rejected";
  status: string;
  remarks: string;
  created_at: string;
}

export interface ProductionTask {
  id: string;
  task_code: string;
  company_id: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  manufacturing_unit: string;
  shift: string;
  target_qty: number;
  produced_qty: number;
  target_date: string | null;
  instructions: string;
  status: "Assigned" | "In Progress" | "Submitted" | "Completed" | "Cancelled";
  created_at: string;
}

export interface ProductionRecord {
  id: string;
  record_code: string;
  company_id: string;
  task_id: string | null;
  employee_id: string;
  employee_name: string;
  product_id: string | null;
  product_name: string;
  product_code: string;
  manufacturing_unit: string;
  production_date: string;
  shift: string;
  planned_qty: number;
  actual_qty: number;
  rejected_qty: number;
  damaged_qty: number;
  batch_id: string | null;
  batch_no: string;
  expiry_date: string | null;
  remarks: string;
  created_at: string;
}

export interface QcTemplate {
  id: string;
  company_id: string;
  product_id: string | null;
  product_name: string;
  dimensions_spec: string;
  absorbency_spec: string;
  material_spec: string;
  packaging_spec: string;
  visual_spec: string;
  is_active: boolean;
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

export interface CompanyOrder {
  id: string;
  po_number: string;
  buyer_name: string;
  product_name: string;
  quantity: number;
  status: string;
  expected_delivery: string | null;
  created_at: string;
}

export interface DispatchAssignment {
  id: string;
  assignment_code: string;
  company_id: string;
  assigned_to_employee_id: string;
  assigned_to_name: string;
  order_id: string | null;
  po_number: string;
  buyer_name: string;
  product_name: string;
  requested_qty: number;
  picked_qty: number;
  packed_qty: number;
  batch_id: string | null;
  batch_no: string;
  vehicle_no: string;
  driver_name: string;
  transporter_name: string;
  dispatch_date: string | null;
  proof_url: string;
  shipment_id: string | null;
  shipment_no: string;
  status: "Assigned" | "Picking" | "Packed" | "Dispatched" | "Cancelled";
  created_at: string;
}
