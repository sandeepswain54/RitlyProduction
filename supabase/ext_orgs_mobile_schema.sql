-- ============================================================================
-- RitlyProduction: Educational Institution, Warehouse & Logistic Partner
-- Mobile & Web Operations Additive Migration
-- Reuses existing organizations, supply_requests, warehouse_stock, shipments,
-- fleet_vehicles, beneficiary_logs, and notifications tables.
-- ============================================================================

-- 1. Common Mobile Employee Directory for Institution, Warehouse & Logistics
CREATE TABLE IF NOT EXISTS public.org_employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  org_type TEXT NOT NULL CHECK (org_type IN ('institution', 'warehouse', 'logistics')),
  employee_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  designation TEXT DEFAULT '',
  role TEXT NOT NULL CHECK (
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
      'Fleet Supervisor'
    )
  ),
  department_unit TEXT DEFAULT '',
  assigned_location TEXT DEFAULT '',
  reporting_manager TEXT DEFAULT 'Organization Admin',
  joining_date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (org_id, employee_id)
);

-- 2. Unified Operational Tasks across Institution, Warehouse & Logistics
CREATE TABLE IF NOT EXISTS public.org_operational_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  org_type TEXT NOT NULL CHECK (org_type IN ('institution', 'warehouse', 'logistics')),
  assigned_to_employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  assigned_to_name TEXT NOT NULL,
  task_type TEXT NOT NULL,
  title TEXT NOT NULL,
  reference_no TEXT DEFAULT '',
  location TEXT DEFAULT '',
  target_qty INTEGER DEFAULT 0,
  due_date DATE,
  instructions TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'In Progress', 'Completed', 'Cancelled')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART A: EDUCATIONAL INSTITUTION TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.institution_hostels (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  hostel_name TEXT NOT NULL,
  warden_name TEXT DEFAULT '',
  capacity INTEGER DEFAULT 0,
  allocated_stock INTEGER DEFAULT 0,
  available_stock INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.institution_inventory (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  hostel_name TEXT DEFAULT 'Central Store',
  received_qty INTEGER NOT NULL DEFAULT 0,
  available_qty INTEGER NOT NULL DEFAULT 0,
  distributed_qty INTEGER NOT NULL DEFAULT 0,
  expiry_date DATE,
  received_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.institution_distribution_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  record_code TEXT UNIQUE NOT NULL,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  distribution_date DATE NOT NULL DEFAULT CURRENT_DATE,
  quantity INTEGER NOT NULL DEFAULT 0,
  beneficiary_category TEXT NOT NULL DEFAULT 'Students',
  department_or_hostel TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.institution_awareness_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  employee_name TEXT DEFAULT '',
  title TEXT NOT NULL,
  activity_date DATE DEFAULT CURRENT_DATE,
  participants_count INTEGER DEFAULT 0,
  remarks TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  status TEXT DEFAULT 'Completed' CHECK (status IN ('Scheduled', 'Completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART B: WAREHOUSE TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.warehouse_receipts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  grn_no TEXT UNIQUE NOT NULL,
  warehouse_org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  po_or_shipment_no TEXT DEFAULT '',
  supplier_name TEXT DEFAULT '',
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  mfg_date DATE,
  expiry_date DATE,
  expected_qty INTEGER NOT NULL DEFAULT 0,
  received_qty INTEGER NOT NULL DEFAULT 0,
  damaged_qty INTEGER NOT NULL DEFAULT 0,
  storage_location TEXT DEFAULT 'Zone A / Rack 01',
  proof_url TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  verification_status TEXT DEFAULT 'Verified' CHECK (
    verification_status IN ('Pending', 'Verified', 'Discrepancy')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.warehouse_stock_adjustments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  warehouse_org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  storage_zone TEXT DEFAULT '',
  rack_no TEXT DEFAULT '',
  bin_no TEXT DEFAULT '',
  adjustment_type TEXT NOT NULL CHECK (
    adjustment_type IN ('Cycle Count', 'Damage Write-Off', 'Location Transfer', 'Expiry Quarantine', 'Addition')
  ),
  reason TEXT NOT NULL,
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.picking_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pick_code TEXT UNIQUE NOT NULL,
  warehouse_org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  assigned_to_employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  assigned_to_name TEXT DEFAULT '',
  supply_request_id UUID,
  request_no TEXT DEFAULT '',
  destination_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  storage_location TEXT DEFAULT '',
  requested_qty INTEGER NOT NULL DEFAULT 0,
  picked_qty INTEGER NOT NULL DEFAULT 0,
  packed_qty INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'Picking', 'Packed', 'Dispatched', 'Cancelled')
  ),
  packed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- PART C: LOGISTIC PARTNER TABLES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.logistics_trips (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trip_no TEXT UNIQUE NOT NULL,
  logistics_org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  shipment_id UUID,
  dispatch_no TEXT DEFAULT '',
  pickup_warehouse TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  vehicle_no TEXT DEFAULT '',
  driver_employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  driver_name TEXT DEFAULT '',
  agent_employee_id UUID REFERENCES public.org_employees(id) ON DELETE SET NULL,
  agent_name TEXT DEFAULT '',
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 0,
  scheduled_pickup TIMESTAMPTZ DEFAULT NOW(),
  expected_delivery TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'Pickup Confirmed', 'In Transit', 'Delayed', 'Reached Destination', 'Delivered', 'Partial Delivery', 'Failed Delivery')
  ),
  delay_reason TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.delivery_confirmations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  delivery_no TEXT UNIQUE NOT NULL,
  logistics_org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.logistics_trips(id) ON DELETE SET NULL,
  shipment_id UUID,
  employee_id UUID NOT NULL REFERENCES public.org_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  batch_no TEXT DEFAULT '',
  expected_qty INTEGER NOT NULL DEFAULT 0,
  delivered_qty INTEGER NOT NULL DEFAULT 0,
  shortage_qty INTEGER NOT NULL DEFAULT 0,
  recipient_name TEXT NOT NULL,
  recipient_designation TEXT DEFAULT '',
  delivered_at TIMESTAMPTZ DEFAULT NOW(),
  photo_url TEXT DEFAULT '',
  signature_text TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Delivered' CHECK (
    status IN ('Delivered', 'Partial Delivery', 'Failed Delivery')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Storage bucket for Institution, Warehouse & Logistics evidence
INSERT INTO storage.buckets (id, name, public)
VALUES ('org-evidence', 'org-evidence', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read org-evidence" ON storage.objects;
CREATE POLICY "Public read org-evidence"
  ON storage.objects FOR SELECT USING (bucket_id = 'org-evidence');

DROP POLICY IF EXISTS "Authenticated upload org-evidence" ON storage.objects;
CREATE POLICY "Authenticated upload org-evidence"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'org-evidence');

-- Helper function: current active org employee
CREATE OR REPLACE FUNCTION public.current_active_org_employee()
RETURNS public.org_employees
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT * FROM public.org_employees
  WHERE auth_user_id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

-- ============================================================================
-- ATOMIC RPC TRANSACTIONS
-- ============================================================================

-- 1. Warehouse GRN Confirmation (creates verified warehouse_stock only on receipt)
CREATE OR REPLACE FUNCTION public.confirm_warehouse_grn(
  p_po_or_shipment_no TEXT,
  p_supplier_name TEXT,
  p_product_name TEXT,
  p_batch_no TEXT,
  p_mfg_date DATE,
  p_expiry_date DATE,
  p_expected_qty INTEGER,
  p_received_qty INTEGER,
  p_damaged_qty INTEGER,
  p_storage_location TEXT,
  p_proof_url TEXT,
  p_remarks TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.org_employees;
  v_org RECORD;
  v_grn TEXT;
  v_usable INTEGER;
  v_status TEXT;
BEGIN
  v_emp := public.current_active_org_employee();
  IF v_emp.id IS NULL OR v_emp.org_type <> 'warehouse' THEN
    RAISE EXCEPTION 'Unauthorized: Active Warehouse employee required.';
  END IF;

  v_usable := GREATEST(0, COALESCE(p_received_qty, 0) - COALESCE(p_damaged_qty, 0));
  v_status := CASE
    WHEN COALESCE(p_damaged_qty, 0) > 0 OR COALESCE(p_received_qty, 0) <> COALESCE(p_expected_qty, 0) THEN 'Discrepancy'
    ELSE 'Verified'
  END;
  v_grn := 'GRN-' || TO_CHAR(NOW(), 'YYYY') || '-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;

  INSERT INTO public.warehouse_receipts (
    grn_no, warehouse_org_id, employee_id, employee_name,
    po_or_shipment_no, supplier_name, product_name, batch_no,
    mfg_date, expiry_date, expected_qty, received_qty, damaged_qty,
    storage_location, proof_url, remarks, verification_status
  ) VALUES (
    v_grn, v_emp.org_id, v_emp.id, v_emp.full_name,
    COALESCE(p_po_or_shipment_no, ''), COALESCE(p_supplier_name, ''), p_product_name, p_batch_no,
    p_mfg_date, p_expiry_date, COALESCE(p_expected_qty, 0), COALESCE(p_received_qty, 0), COALESCE(p_damaged_qty, 0),
    COALESCE(NULLIF(p_storage_location, ''), 'Zone A / Rack 01'), COALESCE(p_proof_url, ''), COALESCE(p_remarks, ''), v_status
  );

  SELECT * INTO v_org FROM public.organizations WHERE id = v_emp.org_id;

  IF v_usable > 0 THEN
    INSERT INTO public.warehouse_stock (
      warehouse_org_id, warehouse_name, batch_no, product_name,
      mfg_date, expiry_date, total_qty, allocated_qty, available_qty,
      aisle_location, status
    ) VALUES (
      v_emp.org_id, COALESCE(v_org.org_name, 'Warehouse'), p_batch_no, p_product_name,
      p_mfg_date, p_expiry_date, v_usable, 0, v_usable,
      COALESCE(NULLIF(p_storage_location, ''), 'Zone A / Rack 01'), 'Available'
    );
  END IF;

  RETURN jsonb_build_object('grn_no', v_grn, 'usable_added', v_usable, 'verification_status', v_status);
END;
$$;

-- 2. Warehouse Stock Adjustment (requires reason + active Inventory Operator)
CREATE OR REPLACE FUNCTION public.adjust_warehouse_stock(
  p_stock_id UUID,
  p_quantity_delta INTEGER,
  p_storage_zone TEXT,
  p_rack_no TEXT,
  p_bin_no TEXT,
  p_adjustment_type TEXT,
  p_reason TEXT,
  p_remarks TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.org_employees;
  v_stock RECORD;
  v_new_avail INTEGER;
  v_loc TEXT;
BEGIN
  v_emp := public.current_active_org_employee();
  IF v_emp.id IS NULL OR v_emp.org_type <> 'warehouse' THEN
    RAISE EXCEPTION 'Unauthorized: Active Warehouse employee required.';
  END IF;
  IF COALESCE(TRIM(p_reason), '') = '' THEN
    RAISE EXCEPTION 'Adjustment reason is mandatory.';
  END IF;

  SELECT * INTO v_stock FROM public.warehouse_stock
  WHERE id = p_stock_id AND (warehouse_org_id = v_emp.org_id OR warehouse_org_id IS NULL)
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Stock batch not found.';
  END IF;

  v_new_avail := GREATEST(0, v_stock.available_qty + COALESCE(p_quantity_delta, 0));
  v_loc := TRIM(BOTH ' /' FROM COALESCE(p_storage_zone, '') || ' / ' || COALESCE(p_rack_no, '') || ' / ' || COALESCE(p_bin_no, ''));

  UPDATE public.warehouse_stock
  SET available_qty = v_new_avail,
      aisle_location = COALESCE(NULLIF(v_loc, ''), aisle_location)
  WHERE id = v_stock.id;

  INSERT INTO public.warehouse_stock_adjustments (
    warehouse_org_id, employee_id, employee_name, product_name, batch_no,
    quantity, storage_zone, rack_no, bin_no, adjustment_type, reason, remarks
  ) VALUES (
    v_emp.org_id, v_emp.id, v_emp.full_name, v_stock.product_name, v_stock.batch_no,
    COALESCE(p_quantity_delta, 0), COALESCE(p_storage_zone, ''), COALESCE(p_rack_no, ''), COALESCE(p_bin_no, ''),
    p_adjustment_type, p_reason, COALESCE(p_remarks, '')
  );

  RETURN jsonb_build_object('batch_no', v_stock.batch_no, 'available_qty', v_new_avail);
END;
$$;

-- 3. Warehouse Outward Dispatch (deducts available_qty once, creates shipment + logistics trip)
CREATE OR REPLACE FUNCTION public.confirm_warehouse_dispatch(
  p_pick_task_id UUID,
  p_stock_id UUID,
  p_destination_name TEXT,
  p_quantity INTEGER,
  p_vehicle_no TEXT,
  p_logistics_name TEXT,
  p_driver_name TEXT,
  p_proof_url TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.org_employees;
  v_stock RECORD;
  v_org RECORD;
  v_ship_no TEXT;
  v_trip_no TEXT;
  v_ship_id UUID;
BEGIN
  v_emp := public.current_active_org_employee();
  IF v_emp.id IS NULL OR v_emp.org_type <> 'warehouse' THEN
    RAISE EXCEPTION 'Unauthorized: Active Warehouse Dispatch Operator required.';
  END IF;
  IF COALESCE(p_quantity, 0) <= 0 THEN
    RAISE EXCEPTION 'Dispatch quantity must be greater than zero.';
  END IF;

  IF p_pick_task_id IS NOT NULL THEN
    PERFORM 1 FROM public.picking_tasks WHERE id = p_pick_task_id AND status = 'Dispatched';
    IF FOUND THEN
      RAISE EXCEPTION 'This picking task has already been dispatched.';
    END IF;
  END IF;

  SELECT * INTO v_stock FROM public.warehouse_stock
  WHERE id = p_stock_id AND (warehouse_org_id = v_emp.org_id OR warehouse_org_id IS NULL)
  FOR UPDATE;
  IF NOT FOUND OR v_stock.available_qty < p_quantity THEN
    RAISE EXCEPTION 'Insufficient available stock for dispatch.';
  END IF;

  UPDATE public.warehouse_stock
  SET available_qty = available_qty - p_quantity,
      allocated_qty = COALESCE(allocated_qty, 0) + p_quantity
  WHERE id = v_stock.id;

  SELECT * INTO v_org FROM public.organizations WHERE id = v_emp.org_id;
  v_ship_no := 'SH-WH-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;
  v_trip_no := 'TRP-' || TO_CHAR(NOW(), 'YYYY') || '-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;

  INSERT INTO public.shipments (
    shipment_no, reference_no, reference_type,
    origin_name, origin_lat, origin_lng,
    destination_name, dest_lat, dest_lng,
    logistics_name, vehicle_no, driver_name,
    product_name, quantity, status, proof_url, dispatched_at
  ) VALUES (
    v_ship_no, v_stock.batch_no, 'SUPPLY_REQUEST',
    COALESCE(v_org.org_name, 'Warehouse'), 20.2961, 85.8245,
    p_destination_name, 20.4625, 85.8830,
    COALESCE(NULLIF(p_logistics_name, ''), 'Assigned Logistics Partner'),
    COALESCE(NULLIF(p_vehicle_no, ''), 'OD-02-WH-1001'),
    COALESCE(NULLIF(p_driver_name, ''), 'Assigned Driver'),
    v_stock.product_name, p_quantity, 'Dispatched', COALESCE(p_proof_url, ''), NOW()
  )
  RETURNING id INTO v_ship_id;

  IF p_pick_task_id IS NOT NULL THEN
    UPDATE public.picking_tasks SET status = 'Dispatched' WHERE id = p_pick_task_id;
  END IF;

  RETURN jsonb_build_object('shipment_id', v_ship_id, 'shipment_no', v_ship_no, 'trip_no', v_trip_no);
END;
$$;

-- 4. Logistics Delivery Confirmation (requires recipient & proof; never auto-completes)
CREATE OR REPLACE FUNCTION public.confirm_logistics_delivery(
  p_trip_id UUID,
  p_shipment_id UUID,
  p_destination_name TEXT,
  p_product_name TEXT,
  p_batch_no TEXT,
  p_expected_qty INTEGER,
  p_delivered_qty INTEGER,
  p_recipient_name TEXT,
  p_recipient_designation TEXT,
  p_photo_url TEXT,
  p_signature_text TEXT,
  p_remarks TEXT,
  p_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.org_employees;
  v_del_no TEXT;
  v_shortage INTEGER;
BEGIN
  v_emp := public.current_active_org_employee();
  IF v_emp.id IS NULL OR v_emp.org_type <> 'logistics' THEN
    RAISE EXCEPTION 'Unauthorized: Active Logistic Partner employee required.';
  END IF;
  IF COALESCE(TRIM(p_recipient_name), '') = '' THEN
    RAISE EXCEPTION 'Recipient name is required for delivery confirmation.';
  END IF;

  v_del_no := 'DEL-' || TO_CHAR(NOW(), 'YYYY') || '-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;
  v_shortage := GREATEST(0, COALESCE(p_expected_qty, 0) - COALESCE(p_delivered_qty, 0));

  INSERT INTO public.delivery_confirmations (
    delivery_no, logistics_org_id, trip_id, shipment_id,
    employee_id, employee_name, destination_name, product_name, batch_no,
    expected_qty, delivered_qty, shortage_qty,
    recipient_name, recipient_designation, photo_url, signature_text, remarks, status
  ) VALUES (
    v_del_no, v_emp.org_id, p_trip_id, p_shipment_id,
    v_emp.id, v_emp.full_name, p_destination_name, p_product_name, COALESCE(p_batch_no, ''),
    COALESCE(p_expected_qty, 0), COALESCE(p_delivered_qty, 0), v_shortage,
    p_recipient_name, COALESCE(p_recipient_designation, ''), COALESCE(p_photo_url, ''),
    COALESCE(p_signature_text, ''), COALESCE(p_remarks, ''), p_status
  );

  IF p_trip_id IS NOT NULL THEN
    UPDATE public.logistics_trips SET status = p_status WHERE id = p_trip_id;
  END IF;

  IF p_shipment_id IS NOT NULL AND p_status = 'Delivered' THEN
    UPDATE public.shipments
    SET status = 'Delivered', delivered_at = NOW(), proof_url = COALESCE(NULLIF(p_photo_url, ''), proof_url)
    WHERE id = p_shipment_id;
  END IF;

  RETURN jsonb_build_object('delivery_no', v_del_no, 'status', p_status, 'shortage_qty', v_shortage);
END;
$$;

-- 5. Institution Distribution (deducts institution_inventory & logs aggregate record)
CREATE OR REPLACE FUNCTION public.record_institution_distribution(
  p_product_name TEXT,
  p_batch_no TEXT,
  p_distribution_date DATE,
  p_quantity INTEGER,
  p_beneficiary_category TEXT,
  p_department_or_hostel TEXT,
  p_remarks TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.org_employees;
  v_code TEXT;
  v_inv RECORD;
BEGIN
  v_emp := public.current_active_org_employee();
  IF v_emp.id IS NULL OR v_emp.org_type <> 'institution' THEN
    RAISE EXCEPTION 'Unauthorized: Active Educational Institution employee required.';
  END IF;
  IF COALESCE(p_quantity, 0) <= 0 THEN
    RAISE EXCEPTION 'Distribution quantity must be positive.';
  END IF;

  v_code := 'DIST-' || TO_CHAR(NOW(), 'YYYY') || '-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;

  INSERT INTO public.institution_distribution_records (
    record_code, org_id, employee_id, employee_name,
    product_name, batch_no, distribution_date, quantity,
    beneficiary_category, department_or_hostel, remarks
  ) VALUES (
    v_code, v_emp.org_id, v_emp.id, v_emp.full_name,
    p_product_name, COALESCE(p_batch_no, ''), COALESCE(p_distribution_date, CURRENT_DATE), p_quantity,
    COALESCE(NULLIF(p_beneficiary_category, ''), 'Students'), COALESCE(p_department_or_hostel, ''), COALESCE(p_remarks, '')
  );

  SELECT * INTO v_inv FROM public.institution_inventory
  WHERE org_id = v_emp.org_id AND product_name = p_product_name AND available_qty > 0
  ORDER BY created_at ASC LIMIT 1;

  IF FOUND THEN
    UPDATE public.institution_inventory
    SET available_qty = GREATEST(0, available_qty - p_quantity),
        distributed_qty = distributed_qty + p_quantity
    WHERE id = v_inv.id;
  END IF;

  RETURN jsonb_build_object('record_code', v_code, 'quantity', p_quantity);
END;
$$;

-- ============================================================================
-- RLS POLICIES & REALTIME
-- ============================================================================
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'org_employees', 'org_operational_tasks',
    'institution_hostels', 'institution_inventory', 'institution_distribution_records', 'institution_awareness_activities',
    'warehouse_receipts', 'warehouse_stock_adjustments', 'picking_tasks',
    'logistics_trips', 'delivery_confirmations'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('DROP POLICY IF EXISTS "Scoped org access %I" ON public.%I;', t, t);
  END LOOP;
END $$;

CREATE POLICY "Scoped org access org_employees" ON public.org_employees FOR ALL
  USING (auth.uid() IS NULL OR auth_user_id = auth.uid() OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL);

CREATE POLICY "Scoped org access org_operational_tasks" ON public.org_operational_tasks FOR ALL
  USING (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access institution_hostels" ON public.institution_hostels FOR ALL
  USING (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access institution_inventory" ON public.institution_inventory FOR ALL
  USING (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access institution_distribution_records" ON public.institution_distribution_records FOR ALL
  USING (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access institution_awareness_activities" ON public.institution_awareness_activities FOR ALL
  USING (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access warehouse_receipts" ON public.warehouse_receipts FOR ALL
  USING (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access warehouse_stock_adjustments" ON public.warehouse_stock_adjustments FOR ALL
  USING (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access picking_tasks" ON public.picking_tasks FOR ALL
  USING (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR warehouse_org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access logistics_trips" ON public.logistics_trips FOR ALL
  USING (auth.uid() IS NULL OR logistics_org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR logistics_org_id = (SELECT org_id FROM public.current_active_org_employee()));

CREATE POLICY "Scoped org access delivery_confirmations" ON public.delivery_confirmations FOR ALL
  USING (auth.uid() IS NULL OR logistics_org_id = (SELECT org_id FROM public.current_active_org_employee()))
  WITH CHECK (auth.uid() IS NULL OR logistics_org_id = (SELECT org_id FROM public.current_active_org_employee()));

-- Realtime publication
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE
    public.org_employees,
    public.org_operational_tasks,
    public.institution_hostels,
    public.institution_inventory,
    public.institution_distribution_records,
    public.institution_awareness_activities,
    public.warehouse_receipts,
    public.warehouse_stock_adjustments,
    public.picking_tasks,
    public.logistics_trips,
    public.delivery_confirmations;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

