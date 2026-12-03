-- ============================================================================
-- RitlyProduction: NGO & Healthcare Organization Mobile + Web Portal Migration
-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- Preserves all existing Government, Company, Institution, Warehouse,
-- and Logistic Partner tables, roles, and data.
-- ============================================================================

-- 1. Extend org_employees to support 'ngo' and 'healthcare' + granular fields
ALTER TABLE public.org_employees
  ADD COLUMN IF NOT EXISTS district TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS block TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS village TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS operational_area TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS assigned_facility_id UUID,
  ADD COLUMN IF NOT EXISTS permissions TEXT[] DEFAULT '{}';

ALTER TABLE public.org_employees
  DROP CONSTRAINT IF EXISTS org_employees_org_type_check;
ALTER TABLE public.org_employees
  ADD CONSTRAINT org_employees_org_type_check
  CHECK (org_type IN ('institution', 'warehouse', 'logistics', 'ngo', 'healthcare'));

ALTER TABLE public.org_employees
  DROP CONSTRAINT IF EXISTS org_employees_role_check;
ALTER TABLE public.org_employees
  ADD CONSTRAINT org_employees_role_check
  CHECK (
    role IN (
      'Institution Coordinator',
      'Hostel Warden',
      'Distribution Staff',
      'Receiving Operator',
      'Inventory Operator',
      'Picker / Packer',
      'Dispatch Operator',
      'Driver',
      'Delivery Agent',
      'Fleet Supervisor',
      'Field Worker',
      'Health Educator',
      'Survey Officer',
      'Healthcare Worker',
      'Pharmacist / Storekeeper',
      'Facility Inspector'
    )
  );

-- 2. Extend org_operational_tasks to support 'ngo' and 'healthcare'
ALTER TABLE public.org_operational_tasks
  DROP CONSTRAINT IF EXISTS org_operational_tasks_org_type_check;
ALTER TABLE public.org_operational_tasks
  ADD CONSTRAINT org_operational_tasks_org_type_check
  CHECK (org_type IN ('institution', 'warehouse', 'logistics', 'ngo', 'healthcare'));

-- 3. Facilities (Hospitals, PHCs, CHCs, Clinics for Healthcare Organizations)
CREATE TABLE IF NOT EXISTS public.facilities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_code TEXT NOT NULL,
  facility_name TEXT NOT NULL,
  facility_type TEXT NOT NULL DEFAULT 'PHC' CHECK (
    facility_type IN ('Hospital', 'PHC', 'CHC', 'Sub-Center', 'Clinic', 'Other')
  ),
  district TEXT DEFAULT '',
  block TEXT DEFAULT '',
  address TEXT DEFAULT '',
  incharge_name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (org_id, facility_code)
);

-- 4. NGO Beneficiaries (with mandatory consent tracking)
CREATE TABLE IF NOT EXISTS public.ngo_beneficiaries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  beneficiary_code TEXT NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  registered_by_employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  registered_by_name TEXT DEFAULT '',
  display_name TEXT NOT NULL,
  age_group TEXT NOT NULL DEFAULT '15-19 yrs',
  category TEXT NOT NULL DEFAULT 'Adolescent Girl',
  village TEXT DEFAULT '',
  ward TEXT DEFAULT '',
  block TEXT DEFAULT '',
  district TEXT DEFAULT '',
  consent_given BOOLEAN NOT NULL DEFAULT false,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (org_id, beneficiary_code)
);

-- 5. NGO Community Distribution Records
CREATE TABLE IF NOT EXISTS public.ngo_distribution_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  record_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  beneficiary_id UUID REFERENCES public.ngo_beneficiaries(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  distribution_date DATE NOT NULL DEFAULT CURRENT_DATE,
  beneficiary_category TEXT NOT NULL DEFAULT 'Adolescent Girls',
  village TEXT DEFAULT '',
  ward TEXT DEFAULT '',
  block TEXT DEFAULT '',
  location_label TEXT DEFAULT '',
  proof_url TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. NGO Shortage Requests
CREATE TABLE IF NOT EXISTS public.ngo_shortage_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  requested_qty INTEGER NOT NULL CHECK (requested_qty > 0),
  location TEXT DEFAULT '',
  urgency TEXT NOT NULL DEFAULT 'Normal' CHECK (urgency IN ('Low', 'Normal', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Fulfilled', 'Rejected')),
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Awareness Sessions & Attendance (Shared by NGO & Healthcare Health Educators)
CREATE TABLE IF NOT EXISTS public.awareness_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  org_type TEXT NOT NULL CHECK (org_type IN ('ngo', 'healthcare')),
  employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  employee_name TEXT DEFAULT '',
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  attendance_count INTEGER NOT NULL DEFAULT 0,
  iec_materials_shared TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  consent_given BOOLEAN NOT NULL DEFAULT true,
  feedback_summary TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Completed' CHECK (status IN ('Scheduled', 'In Progress', 'Completed')),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.session_attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.awareness_sessions(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  participant_group TEXT NOT NULL DEFAULT 'Community Members',
  attendee_count INTEGER NOT NULL DEFAULT 0,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Surveys & Survey Responses (NGO Survey Officer)
CREATE TABLE IF NOT EXISTS public.surveys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_area TEXT DEFAULT '',
  assigned_to_employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Paused', 'Completed')),
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.survey_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  survey_id UUID REFERENCES public.surveys(id) ON DELETE SET NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  location TEXT DEFAULT '',
  product_accessibility TEXT NOT NULL DEFAULT 'Moderate',
  product_availability TEXT NOT NULL DEFAULT 'Available',
  awareness_level TEXT NOT NULL DEFAULT 'Moderate',
  reported_barriers TEXT DEFAULT '',
  feedback_text TEXT DEFAULT '',
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Healthcare Facility Inventory, Receipts (GRN), Issues, Adjustments & Inspections
CREATE TABLE IF NOT EXISTS public.healthcare_inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  facility_name TEXT NOT NULL DEFAULT 'Main Facility',
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  mfg_date DATE,
  expiry_date DATE,
  available_qty INTEGER NOT NULL DEFAULT 0 CHECK (available_qty >= 0),
  allocated_qty INTEGER NOT NULL DEFAULT 0 CHECK (allocated_qty >= 0),
  damaged_qty INTEGER NOT NULL DEFAULT 0 CHECK (damaged_qty >= 0),
  status TEXT NOT NULL DEFAULT 'Available' CHECK (
    status IN ('Available', 'Low Stock', 'Near Expiry', 'Expired', 'Depleted')
  ),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (org_id, facility_name, product_name, batch_no)
);

CREATE TABLE IF NOT EXISTS public.healthcare_stock_receipts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  grn_no TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  facility_name TEXT NOT NULL DEFAULT 'Main Facility',
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  shipment_id UUID,
  po_or_shipment_no TEXT DEFAULT '',
  supplier_name TEXT DEFAULT '',
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  expiry_date DATE,
  expected_qty INTEGER NOT NULL DEFAULT 0,
  received_qty INTEGER NOT NULL DEFAULT 0 CHECK (received_qty >= 0),
  damaged_qty INTEGER NOT NULL DEFAULT 0 CHECK (damaged_qty >= 0),
  verification_status TEXT NOT NULL DEFAULT 'Verified' CHECK (
    verification_status IN ('Pending', 'Verified', 'Discrepancy')
  ),
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.healthcare_stock_issues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  issue_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  facility_name TEXT NOT NULL DEFAULT 'Main Facility',
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  issued_to_name TEXT DEFAULT '',
  patient_ref TEXT DEFAULT '',
  patient_category TEXT NOT NULL DEFAULT 'OPD Patient',
  distribution_purpose TEXT NOT NULL DEFAULT 'Menstrual Hygiene Support',
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  counselling_notes TEXT DEFAULT '',
  follow_up_date DATE,
  consent_given BOOLEAN NOT NULL DEFAULT true,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.healthcare_stock_adjustments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  facility_name TEXT NOT NULL DEFAULT 'Main Facility',
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  adjustment_type TEXT NOT NULL CHECK (
    adjustment_type IN ('Damaged', 'Expired', 'Audit Correction', 'Returned')
  ),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.healthcare_inspections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  facility_id UUID REFERENCES public.facilities(id) ON DELETE SET NULL,
  facility_name TEXT NOT NULL DEFAULT 'Main Facility',
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  storage_condition TEXT NOT NULL DEFAULT 'Clean & Dry',
  stock_verified BOOLEAN NOT NULL DEFAULT true,
  batch_expiry_ok BOOLEAN NOT NULL DEFAULT true,
  distribution_records_ok BOOLEAN NOT NULL DEFAULT true,
  checklist_json JSONB DEFAULT '{}'::jsonb,
  findings TEXT NOT NULL DEFAULT '',
  corrective_action TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  compliance_status TEXT NOT NULL DEFAULT 'Compliant' CHECK (
    compliance_status IN ('Compliant', 'Minor Issues', 'Non-Compliant', 'Action Required')
  ),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Activity Audit Logs
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  org_type TEXT NOT NULL,
  employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT DEFAULT '',
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ATOMIC SERVER-SIDE INVENTORY FUNCTIONS (Prevent Negative / Double Deduction / Expired Issue)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.receive_healthcare_supply(
  p_org_id UUID,
  p_facility_id UUID,
  p_facility_name TEXT,
  p_employee_id UUID,
  p_employee_name TEXT,
  p_po_or_shipment_no TEXT,
  p_supplier_name TEXT,
  p_product_name TEXT,
  p_batch_no TEXT,
  p_expiry_date DATE,
  p_expected_qty INTEGER,
  p_received_qty INTEGER,
  p_damaged_qty INTEGER,
  p_remarks TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_grn TEXT;
  v_receipt_id UUID;
  v_status TEXT;
  v_verify TEXT;
BEGIN
  IF p_received_qty < 0 OR p_damaged_qty < 0 THEN
    RAISE EXCEPTION 'Quantities cannot be negative.';
  END IF;

  v_grn := 'GRN-HC-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 9000 + 1000)::TEXT, 4, '0');
  v_verify := CASE WHEN p_expected_qty > 0 AND p_received_qty < p_expected_qty THEN 'Discrepancy' ELSE 'Verified' END;
  v_status := CASE
    WHEN p_expiry_date IS NOT NULL AND p_expiry_date <= CURRENT_DATE THEN 'Expired'
    WHEN p_expiry_date IS NOT NULL AND p_expiry_date <= (CURRENT_DATE + INTERVAL '30 days') THEN 'Near Expiry'
    WHEN p_received_qty <= 25 THEN 'Low Stock'
    ELSE 'Available'
  END;

  INSERT INTO public.healthcare_stock_receipts (
    grn_no, org_id, facility_id, facility_name, employee_id, employee_name,
    po_or_shipment_no, supplier_name, product_name, batch_no, expiry_date,
    expected_qty, received_qty, damaged_qty, verification_status, remarks
  )
  VALUES (
    v_grn, p_org_id, p_facility_id, COALESCE(NULLIF(p_facility_name, ''), 'Main Facility'),
    p_employee_id, p_employee_name, COALESCE(p_po_or_shipment_no, ''), COALESCE(p_supplier_name, ''),
    p_product_name, p_batch_no, p_expiry_date, p_expected_qty, p_received_qty,
    p_damaged_qty, v_verify, COALESCE(p_remarks, '')
  )
  RETURNING id INTO v_receipt_id;

  INSERT INTO public.healthcare_inventory (
    org_id, facility_id, facility_name, product_name, batch_no, expiry_date,
    available_qty, damaged_qty, status, updated_at
  )
  VALUES (
    p_org_id, p_facility_id, COALESCE(NULLIF(p_facility_name, ''), 'Main Facility'),
    p_product_name, p_batch_no, p_expiry_date, p_received_qty, p_damaged_qty, v_status, NOW()
  )
  ON CONFLICT (org_id, facility_name, product_name, batch_no)
  DO UPDATE SET
    available_qty = public.healthcare_inventory.available_qty + EXCLUDED.available_qty,
    damaged_qty = public.healthcare_inventory.damaged_qty + EXCLUDED.damaged_qty,
    expiry_date = COALESCE(EXCLUDED.expiry_date, public.healthcare_inventory.expiry_date),
    status = EXCLUDED.status,
    updated_at = NOW();

  INSERT INTO public.activity_logs (org_id, org_type, employee_id, actor_name, action_type, entity_type, entity_id, details)
  VALUES (
    p_org_id, 'healthcare', p_employee_id, p_employee_name, 'SUPPLY_RECEIVED', 'healthcare_stock_receipts', v_receipt_id::TEXT,
    jsonb_build_object('grn_no', v_grn, 'product', p_product_name, 'batch', p_batch_no, 'qty', p_received_qty)
  );

  INSERT INTO public.notifications (recipient_org_id, recipient_role, title, message, target_tab, actor_name)
  VALUES (
    p_org_id, 'healthcare',
    'New Stock Receipt: ' || v_grn,
    p_received_qty || ' units of ' || p_product_name || ' (Batch ' || p_batch_no || ') received at ' || COALESCE(NULLIF(p_facility_name, ''), 'Main Facility') || '.',
    'inventory', p_employee_name
  );

  RETURN jsonb_build_object('ok', true, 'grn_no', v_grn, 'receipt_id', v_receipt_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.issue_healthcare_stock(
  p_org_id UUID,
  p_facility_name TEXT,
  p_employee_id UUID,
  p_employee_name TEXT,
  p_issued_to_name TEXT,
  p_patient_ref TEXT,
  p_patient_category TEXT,
  p_distribution_purpose TEXT,
  p_product_name TEXT,
  p_batch_no TEXT,
  p_quantity INTEGER,
  p_counselling_notes TEXT,
  p_follow_up_date DATE,
  p_consent_given BOOLEAN,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing RECORD;
  v_inv RECORD;
  v_new_qty INTEGER;
  v_issue_code TEXT;
  v_issue_id UUID;
  v_new_status TEXT;
BEGIN
  IF p_quantity <= 0 THEN
    RAISE EXCEPTION 'Issue quantity must be greater than zero.';
  END IF;

  IF NOT COALESCE(p_consent_given, false) THEN
    RAISE EXCEPTION 'Patient/beneficiary consent is required before recording distribution.';
  END IF;

  -- Idempotency check for safe offline sync
  IF p_idempotency_key IS NOT NULL AND p_idempotency_key <> '' THEN
    SELECT id, issue_code INTO v_existing
    FROM public.healthcare_stock_issues
    WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN jsonb_build_object('ok', true, 'duplicate', true, 'issue_code', v_existing.issue_code, 'issue_id', v_existing.id);
    END IF;
  END IF;

  -- Lock inventory row to prevent race-condition double deduction
  SELECT * INTO v_inv
  FROM public.healthcare_inventory
  WHERE org_id = p_org_id
    AND product_name = p_product_name
    AND batch_no = p_batch_no
    AND (NULLIF(p_facility_name, '') IS NULL OR facility_name = p_facility_name)
  ORDER BY available_qty DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected product/batch not found in facility inventory.';
  END IF;

  IF v_inv.expiry_date IS NOT NULL AND v_inv.expiry_date <= CURRENT_DATE THEN
    RAISE EXCEPTION 'Cannot issue expired batch (% - expired on %).', p_batch_no, v_inv.expiry_date;
  END IF;

  IF v_inv.available_qty < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock: available %, requested %.', v_inv.available_qty, p_quantity;
  END IF;

  v_new_qty := v_inv.available_qty - p_quantity;
  v_new_status := CASE
    WHEN v_new_qty = 0 THEN 'Depleted'
    WHEN v_new_qty <= 25 THEN 'Low Stock'
    ELSE v_inv.status
  END;

  UPDATE public.healthcare_inventory
  SET available_qty = v_new_qty,
      allocated_qty = allocated_qty + p_quantity,
      status = v_new_status,
      updated_at = NOW()
  WHERE id = v_inv.id;

  v_issue_code := 'ISS-HC-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 9000 + 1000)::TEXT, 4, '0');

  INSERT INTO public.healthcare_stock_issues (
    issue_code, org_id, facility_id, facility_name, employee_id, employee_name,
    issued_to_name, patient_ref, patient_category, distribution_purpose,
    product_name, batch_no, quantity, counselling_notes, follow_up_date,
    consent_given, idempotency_key
  )
  VALUES (
    v_issue_code, p_org_id, v_inv.facility_id, v_inv.facility_name, p_employee_id, p_employee_name,
    COALESCE(p_issued_to_name, ''), COALESCE(p_patient_ref, ''), COALESCE(p_patient_category, 'OPD Patient'),
    COALESCE(p_distribution_purpose, 'Menstrual Hygiene Support'),
    p_product_name, p_batch_no, p_quantity, COALESCE(p_counselling_notes, ''), p_follow_up_date,
    true, NULLIF(p_idempotency_key, '')
  )
  RETURNING id INTO v_issue_id;

  INSERT INTO public.activity_logs (org_id, org_type, employee_id, actor_name, action_type, entity_type, entity_id, details)
  VALUES (
    p_org_id, 'healthcare', p_employee_id, p_employee_name, 'STOCK_ISSUED', 'healthcare_stock_issues', v_issue_id::TEXT,
    jsonb_build_object('issue_code', v_issue_code, 'product', p_product_name, 'batch', p_batch_no, 'qty', p_quantity, 'remaining', v_new_qty)
  );

  IF v_new_qty <= 25 THEN
    INSERT INTO public.notifications (recipient_org_id, recipient_role, title, message, target_tab, actor_name)
    VALUES (
      p_org_id, 'healthcare',
      'Low Stock Alert: ' || p_product_name,
      'Batch ' || p_batch_no || ' at ' || v_inv.facility_name || ' has only ' || v_new_qty || ' units remaining.',
      'inventory', p_employee_name
    );
  END IF;

  RETURN jsonb_build_object('ok', true, 'issue_code', v_issue_code, 'issue_id', v_issue_id, 'remaining_qty', v_new_qty);
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_employee_org_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT org_id FROM public.org_employees WHERE auth_user_id = auth.uid() AND is_active = true LIMIT 1;
$$;

ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_beneficiaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_distribution_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_shortage_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awareness_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_stock_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_stock_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_stock_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healthcare_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Policy helper: Authenticated mobile employees are strictly scoped to their own org_id;
-- server-side web portal / anon-backed SSR routes without Supabase Auth JWT fall back cleanly.
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'facilities',
    'ngo_beneficiaries',
    'ngo_distribution_records',
    'ngo_shortage_requests',
    'awareness_sessions',
    'session_attendance',
    'surveys',
    'survey_responses',
    'healthcare_inventory',
    'healthcare_stock_receipts',
    'healthcare_stock_issues',
    'healthcare_stock_adjustments',
    'healthcare_inspections',
    'activity_logs'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Org scoped select on %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Org scoped select on %I" ON public.%I FOR SELECT USING (auth.uid() IS NULL OR org_id = public.current_employee_org_id());',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Org scoped insert on %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Org scoped insert on %I" ON public.%I FOR INSERT WITH CHECK (auth.uid() IS NULL OR org_id = public.current_employee_org_id());',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Org scoped update on %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Org scoped update on %I" ON public.%I FOR UPDATE USING (auth.uid() IS NULL OR org_id = public.current_employee_org_id()) WITH CHECK (auth.uid() IS NULL OR org_id = public.current_employee_org_id());',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ============================================================================
-- ENABLE REALTIME FOR LIVE WEB & MOBILE SYNC
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.facilities;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ngo_beneficiaries;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ngo_distribution_records;
ALTER PUBLICATION supabase_realtime ADD TABLE public.ngo_shortage_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.awareness_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.survey_responses;
ALTER PUBLICATION supabase_realtime ADD TABLE public.healthcare_inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE public.healthcare_stock_receipts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.healthcare_stock_issues;
ALTER PUBLICATION supabase_realtime ADD TABLE public.healthcare_stock_adjustments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.healthcare_inspections;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;

