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

