-- ============================================================================
-- RitlyProduction: Company / Manufacturer Mobile & Web Operations Migration
-- Safe, additive SQL migration. Reuses existing products, batches,
-- quality_inspections, purchase_orders, shipments, stock_movements, and
-- organizations tables without modifying or deleting existing records.
-- ============================================================================

-- 1. Company Employees (Production Operator, QC Inspector, Dispatch Staff)
CREATE TABLE IF NOT EXISTS public.company_employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  company_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  employee_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT DEFAULT '',
  designation TEXT DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('Production Operator', 'QC Inspector', 'Dispatch Staff')),
  manufacturing_unit TEXT DEFAULT 'Main Plant',
  joining_date DATE DEFAULT CURRENT_DATE,
  reporting_manager TEXT DEFAULT 'Company Admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (company_id, employee_id)
);

-- 2. Production Plans & Tasks (Assigned by Company Admin to Production Operators)
CREATE TABLE IF NOT EXISTS public.production_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_code TEXT UNIQUE NOT NULL,
  company_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  assigned_to_employee_id UUID NOT NULL REFERENCES public.company_employees(id) ON DELETE CASCADE,
  assigned_to_name TEXT NOT NULL,
  product_id UUID,
  product_name TEXT NOT NULL,
  product_code TEXT DEFAULT '',
  manufacturing_unit TEXT DEFAULT 'Main Plant',
  shift TEXT DEFAULT 'Morning',
  target_qty INTEGER NOT NULL DEFAULT 0,
  produced_qty INTEGER NOT NULL DEFAULT 0,
  target_date DATE,
  instructions TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'In Progress', 'Submitted', 'Completed', 'Cancelled')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Daily Production Records (Submitted by Production Operator; creates pending QC batch)
CREATE TABLE IF NOT EXISTS public.production_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  record_code TEXT UNIQUE NOT NULL,
  company_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  task_id UUID REFERENCES public.production_tasks(id) ON DELETE SET NULL,
  employee_id UUID NOT NULL REFERENCES public.company_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  product_id UUID,
  product_name TEXT NOT NULL,
  product_code TEXT DEFAULT '',
  manufacturing_unit TEXT DEFAULT 'Main Plant',
  production_date DATE NOT NULL DEFAULT CURRENT_DATE,
  shift TEXT DEFAULT 'Morning',
  planned_qty INTEGER NOT NULL DEFAULT 0,
  actual_qty INTEGER NOT NULL DEFAULT 0,
  rejected_qty INTEGER NOT NULL DEFAULT 0,
  damaged_qty INTEGER NOT NULL DEFAULT 0,
  batch_id UUID,
  batch_no TEXT NOT NULL,
  expiry_date DATE,
  remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Product-Specific QC Test Templates (Configured in Company Web Portal)
CREATE TABLE IF NOT EXISTS public.qc_test_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  product_id UUID,
  product_name TEXT NOT NULL,
  dimensions_spec TEXT DEFAULT 'Standard dimensions & thickness within +/-2mm',
  absorbency_spec TEXT DEFAULT 'Rapid absorption & zero leakage under pressure',
  material_spec TEXT DEFAULT 'Medical-grade soft non-woven top sheet',
  packaging_spec TEXT DEFAULT 'Hermetic seal, intact outer pack & batch stamp',
  visual_spec TEXT DEFAULT 'Clean surface, no stains, tears, or foreign particles',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Dispatch Assignments (Assigned by Company Admin to Dispatch Staff)
CREATE TABLE IF NOT EXISTS public.dispatch_assignments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_code TEXT UNIQUE NOT NULL,
  company_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  assigned_to_employee_id UUID NOT NULL REFERENCES public.company_employees(id) ON DELETE CASCADE,
  assigned_to_name TEXT NOT NULL,
  order_id UUID,
  po_number TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  requested_qty INTEGER NOT NULL DEFAULT 0,
  picked_qty INTEGER NOT NULL DEFAULT 0,
  packed_qty INTEGER NOT NULL DEFAULT 0,
  batch_id UUID,
  batch_no TEXT DEFAULT '',
  vehicle_no TEXT DEFAULT '',
  driver_name TEXT DEFAULT '',
  transporter_name TEXT DEFAULT '',
  dispatch_date DATE,
  proof_url TEXT DEFAULT '',
  shipment_id UUID,
  shipment_no TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'Picking', 'Packed', 'Dispatched', 'Cancelled')
  ),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_comp_emp_auth ON public.company_employees(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_comp_emp_company ON public.company_employees(company_id, role);
CREATE INDEX IF NOT EXISTS idx_prod_tasks_emp ON public.production_tasks(assigned_to_employee_id, status);
CREATE INDEX IF NOT EXISTS idx_prod_records_comp ON public.production_records(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_qc_templates_comp ON public.qc_test_templates(company_id, product_name);
CREATE INDEX IF NOT EXISTS idx_dispatch_assign_emp ON public.dispatch_assignments(assigned_to_employee_id, status);

-- Storage bucket for Company QC & Dispatch Evidence (reuses public read + auth upload)
INSERT INTO storage.buckets (id, name, public)
VALUES ('company-evidence', 'company-evidence', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read company-evidence" ON storage.objects;
CREATE POLICY "Public read company-evidence"
  ON storage.objects FOR SELECT USING (bucket_id = 'company-evidence');

DROP POLICY IF EXISTS "Authenticated upload company-evidence" ON storage.objects;
CREATE POLICY "Authenticated upload company-evidence"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'company-evidence');

-- Helper function: fetch active company employee row for current Supabase Auth user
CREATE OR REPLACE FUNCTION public.current_active_company_employee()
RETURNS public.company_employees
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT * FROM public.company_employees
  WHERE auth_user_id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

-- Transactional RPC for Dispatch Staff (prevents duplicate stock deduction & validates QC approval)
CREATE OR REPLACE FUNCTION public.confirm_company_dispatch(
  p_assignment_id UUID,
  p_order_id UUID,
  p_po_number TEXT,
  p_batch_id UUID,
  p_dispatch_qty INTEGER,
  p_picked_qty INTEGER,
  p_packed_qty INTEGER,
  p_vehicle_no TEXT,
  p_driver_name TEXT,
  p_transporter_name TEXT,
  p_dispatch_date DATE,
  p_proof_url TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_emp public.company_employees;
  v_batch RECORD;
  v_order RECORD;
  v_company RECORD;
  v_ship_no TEXT;
  v_ship_id UUID;
  v_new_avail INTEGER;
  v_new_disp INTEGER;
BEGIN
  v_emp := public.current_active_company_employee();
  IF v_emp.id IS NULL OR v_emp.role <> 'Dispatch Staff' THEN
    RAISE EXCEPTION 'Unauthorized: Active Dispatch Staff profile required.';
  END IF;

  IF p_dispatch_qty IS NULL OR p_dispatch_qty <= 0 THEN
    RAISE EXCEPTION 'Dispatch quantity must be greater than zero.';
  END IF;

  -- Prevent duplicate dispatch if assignment already dispatched
  IF p_assignment_id IS NOT NULL THEN
    PERFORM 1 FROM public.dispatch_assignments
    WHERE id = p_assignment_id AND company_id = v_emp.company_id AND status = 'Dispatched';
    IF FOUND THEN
      RAISE EXCEPTION 'This dispatch assignment has already been dispatched.';
    END IF;
  END IF;

  -- Lock batch row to prevent concurrent over-deduction
  SELECT * INTO v_batch FROM public.batches
  WHERE id = p_batch_id AND org_id = v_emp.company_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected batch not found for your company.';
  END IF;

  IF v_batch.quality_status <> 'Approved' THEN
    RAISE EXCEPTION 'Batch % is %, only Quality-Approved batches can be dispatched.', v_batch.batch_no, v_batch.quality_status;
  END IF;

  IF v_batch.expiry_date IS NOT NULL AND v_batch.expiry_date::date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Batch % is expired and cannot be dispatched.', v_batch.batch_no;
  END IF;

  IF p_dispatch_qty > v_batch.available_qty THEN
    RAISE EXCEPTION 'Insufficient stock in batch %. Available: %, Requested: %.', v_batch.batch_no, v_batch.available_qty, p_dispatch_qty;
  END IF;

  SELECT * INTO v_company FROM public.organizations WHERE id = v_emp.company_id;
  IF p_order_id IS NOT NULL THEN
    SELECT * INTO v_order FROM public.purchase_orders WHERE id = p_order_id;
  END IF;

  v_new_avail := v_batch.available_qty - p_dispatch_qty;
  v_new_disp := COALESCE(v_batch.dispatched_qty, 0) + p_dispatch_qty;

  UPDATE public.batches
  SET available_qty = v_new_avail,
      dispatched_qty = v_new_disp,
      status = CASE WHEN v_new_avail = 0 THEN 'Fully Dispatched' ELSE 'Partially Dispatched' END
  WHERE id = v_batch.id;

  v_ship_no := 'SH-' || TO_CHAR(NOW(), 'YYYY') || '-' || FLOOR(1000 + RANDOM() * 8999)::TEXT;

  INSERT INTO public.shipments (
    shipment_no, reference_no, reference_type,
    origin_name, origin_lat, origin_lng,
    destination_name, dest_lat, dest_lng,
    logistics_name, vehicle_no, driver_name,
    product_name, quantity, status, proof_url,
    dispatched_at
  )
  VALUES (
    v_ship_no,
    COALESCE(NULLIF(p_po_number, ''), v_order.po_number, v_batch.batch_no),
    'PO',
    COALESCE(v_company.district, v_company.org_name, 'Company Plant'),
    20.2961, 85.8245,
    COALESCE(v_order.buyer_name, 'Assigned Warehouse'),
    20.4625, 85.8830,
    COALESCE(NULLIF(p_transporter_name, ''), 'Company Dispatch Fleet'),
    COALESCE(NULLIF(p_vehicle_no, ''), 'OD-02-MH-1001'),
    COALESCE(NULLIF(p_driver_name, ''), v_emp.full_name),
    v_batch.product_name,
    p_dispatch_qty,
    'In Transit',
    COALESCE(p_proof_url, ''),
    COALESCE(p_dispatch_date::timestamptz, NOW())
  )
  RETURNING id INTO v_ship_id;

  IF p_order_id IS NOT NULL THEN
    UPDATE public.purchase_orders
    SET status = 'In Transit'
    WHERE id = p_order_id;
  END IF;

  IF p_assignment_id IS NOT NULL THEN
    UPDATE public.dispatch_assignments
    SET picked_qty = COALESCE(p_picked_qty, p_dispatch_qty),
        packed_qty = COALESCE(p_packed_qty, p_dispatch_qty),
        batch_id = v_batch.id,
        batch_no = v_batch.batch_no,
        vehicle_no = COALESCE(p_vehicle_no, ''),
        driver_name = COALESCE(p_driver_name, ''),
        transporter_name = COALESCE(p_transporter_name, ''),
        dispatch_date = COALESCE(p_dispatch_date, CURRENT_DATE),
        proof_url = COALESCE(p_proof_url, ''),
        shipment_id = v_ship_id,
        shipment_no = v_ship_no,
        status = 'Dispatched'
    WHERE id = p_assignment_id AND company_id = v_emp.company_id;
  END IF;

  INSERT INTO public.batch_history (company_id, batch_id, batch_no, action, details, performed_by)
  VALUES (
    v_emp.company_id,
    v_batch.id,
    v_batch.batch_no,
    'Dispatched via Mobile',
    'Dispatched ' || p_dispatch_qty || ' packets under ' || v_ship_no || ' (Vehicle: ' || COALESCE(p_vehicle_no, 'N/A') || ')',
    v_emp.email
  );

  INSERT INTO public.stock_movements (company_id, product_id, product_name, batch_id, batch_no, movement_type, quantity, reference_no, notes, performed_by)
  VALUES (
    v_emp.company_id,
    v_batch.product_id,
    v_batch.product_name,
    v_batch.id,
    v_batch.batch_no,
    'Outward Dispatch',
    -p_dispatch_qty,
    v_ship_no,
    'Mobile Dispatch by ' || v_emp.full_name,
    v_emp.email
  );

  RETURN jsonb_build_object(
    'shipment_id', v_ship_id,
    'shipment_no', v_ship_no,
    'batch_no', v_batch.batch_no,
    'remaining_qty', v_new_avail
  );
END;
$$;

-- RLS on new Company Mobile tables
ALTER TABLE public.company_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qc_test_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_assignments ENABLE ROW LEVEL SECURITY;

-- company_employees
DROP POLICY IF EXISTS "Company employees read own or server" ON public.company_employees;
CREATE POLICY "Company employees read own or server"
  ON public.company_employees FOR SELECT
  USING (
    auth.uid() IS NULL
    OR auth_user_id = auth.uid()
    OR company_id = (SELECT company_id FROM public.current_active_company_employee())
  );

DROP POLICY IF EXISTS "Server manages company employees" ON public.company_employees;
CREATE POLICY "Server manages company employees"
  ON public.company_employees FOR ALL
  USING (auth.uid() IS NULL)
  WITH CHECK (auth.uid() IS NULL);

-- production_tasks
DROP POLICY IF EXISTS "Production tasks scoped access" ON public.production_tasks;
CREATE POLICY "Production tasks scoped access"
  ON public.production_tasks FOR SELECT
  USING (
    auth.uid() IS NULL
    OR company_id = (SELECT company_id FROM public.current_active_company_employee())
  );

DROP POLICY IF EXISTS "Production tasks update by operator or server" ON public.production_tasks;
CREATE POLICY "Production tasks update by operator or server"
  ON public.production_tasks FOR ALL
  USING (
    auth.uid() IS NULL
    OR (
      assigned_to_employee_id = (SELECT id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Production Operator'
    )
  )
  WITH CHECK (
    auth.uid() IS NULL
    OR (
      assigned_to_employee_id = (SELECT id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Production Operator'
    )
  );

-- production_records
DROP POLICY IF EXISTS "Production records scoped read" ON public.production_records;
CREATE POLICY "Production records scoped read"
  ON public.production_records FOR SELECT
  USING (
    auth.uid() IS NULL
    OR company_id = (SELECT company_id FROM public.current_active_company_employee())
  );

DROP POLICY IF EXISTS "Production records insert by operator or server" ON public.production_records;
CREATE POLICY "Production records insert by operator or server"
  ON public.production_records FOR INSERT
  WITH CHECK (
    auth.uid() IS NULL
    OR (
      company_id = (SELECT company_id FROM public.current_active_company_employee())
      AND employee_id = (SELECT id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Production Operator'
    )
  );

-- qc_test_templates
DROP POLICY IF EXISTS "QC templates scoped read" ON public.qc_test_templates;
CREATE POLICY "QC templates scoped read"
  ON public.qc_test_templates FOR SELECT
  USING (
    auth.uid() IS NULL
    OR company_id = (SELECT company_id FROM public.current_active_company_employee())
  );

DROP POLICY IF EXISTS "QC templates server write" ON public.qc_test_templates;
CREATE POLICY "QC templates server write"
  ON public.qc_test_templates FOR ALL
  USING (auth.uid() IS NULL)
  WITH CHECK (auth.uid() IS NULL);

-- dispatch_assignments
DROP POLICY IF EXISTS "Dispatch assignments scoped read" ON public.dispatch_assignments;
CREATE POLICY "Dispatch assignments scoped read"
  ON public.dispatch_assignments FOR SELECT
  USING (
    auth.uid() IS NULL
    OR company_id = (SELECT company_id FROM public.current_active_company_employee())
  );

DROP POLICY IF EXISTS "Dispatch assignments update by staff or server" ON public.dispatch_assignments;
CREATE POLICY "Dispatch assignments update by staff or server"
  ON public.dispatch_assignments FOR ALL
  USING (
    auth.uid() IS NULL
    OR (
      company_id = (SELECT company_id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Dispatch Staff'
    )
  )
  WITH CHECK (
    auth.uid() IS NULL
    OR (
      company_id = (SELECT company_id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Dispatch Staff'
    )
  );

-- Realtime publication (ignore error if already added)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE
    public.company_employees,
    public.production_tasks,
    public.production_records,
    public.qc_test_templates,
    public.dispatch_assignments;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Additive RLS policies on shared Company tables for authenticated mobile Company employees
DO $$
BEGIN
  -- products: company employees can read their company's products
  DROP POLICY IF EXISTS "Company mobile read products" ON public.products;
  CREATE POLICY "Company mobile read products" ON public.products FOR SELECT
    USING (org_id = (SELECT company_id FROM public.current_active_company_employee()));

  -- batches: company employees can read; Production Operator can insert; QC Inspector can update
  DROP POLICY IF EXISTS "Company mobile read batches" ON public.batches;
  CREATE POLICY "Company mobile read batches" ON public.batches FOR SELECT
    USING (org_id = (SELECT company_id FROM public.current_active_company_employee()));

  DROP POLICY IF EXISTS "Company mobile operator insert batches" ON public.batches;
  CREATE POLICY "Company mobile operator insert batches" ON public.batches FOR INSERT
    WITH CHECK (
      org_id = (SELECT company_id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'Production Operator'
    );

  DROP POLICY IF EXISTS "Company mobile qc update batches" ON public.batches;
  CREATE POLICY "Company mobile qc update batches" ON public.batches FOR UPDATE
    USING (
      org_id = (SELECT company_id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'QC Inspector'
    );

  -- quality_inspections: company employees can read; QC Inspector can insert
  DROP POLICY IF EXISTS "Company mobile read qc" ON public.quality_inspections;
  CREATE POLICY "Company mobile read qc" ON public.quality_inspections FOR SELECT
    USING (company_id = (SELECT company_id FROM public.current_active_company_employee()));

  DROP POLICY IF EXISTS "Company mobile qc insert" ON public.quality_inspections;
  CREATE POLICY "Company mobile qc insert" ON public.quality_inspections FOR INSERT
    WITH CHECK (
      company_id = (SELECT company_id FROM public.current_active_company_employee())
      AND (SELECT role FROM public.current_active_company_employee()) = 'QC Inspector'
    );

  -- batch_history & stock_movements
  DROP POLICY IF EXISTS "Company mobile read batch_history" ON public.batch_history;
  CREATE POLICY "Company mobile read batch_history" ON public.batch_history FOR SELECT
    USING (company_id = (SELECT company_id FROM public.current_active_company_employee()));

  DROP POLICY IF EXISTS "Company mobile insert batch_history" ON public.batch_history;
  CREATE POLICY "Company mobile insert batch_history" ON public.batch_history FOR INSERT
    WITH CHECK (company_id = (SELECT company_id FROM public.current_active_company_employee()));

  DROP POLICY IF EXISTS "Company mobile read stock_movements" ON public.stock_movements;
  CREATE POLICY "Company mobile read stock_movements" ON public.stock_movements FOR SELECT
    USING (company_id = (SELECT company_id FROM public.current_active_company_employee()));

  DROP POLICY IF EXISTS "Company mobile insert stock_movements" ON public.stock_movements;
  CREATE POLICY "Company mobile insert stock_movements" ON public.stock_movements FOR INSERT
    WITH CHECK (company_id = (SELECT company_id FROM public.current_active_company_employee()));

  -- purchase_orders & shipments & manufacturing_units
  DROP POLICY IF EXISTS "Company mobile read orders" ON public.purchase_orders;
  CREATE POLICY "Company mobile read orders" ON public.purchase_orders FOR SELECT
    USING (
      manufacturer_org_id = (SELECT company_id FROM public.current_active_company_employee())
      OR manufacturer_org_id IS NULL
      OR buyer_org_id = (SELECT company_id FROM public.current_active_company_employee())
    );

  DROP POLICY IF EXISTS "Company mobile read shipments" ON public.shipments;
  CREATE POLICY "Company mobile read shipments" ON public.shipments FOR SELECT
    USING ((SELECT id FROM public.current_active_company_employee()) IS NOT NULL);

  DROP POLICY IF EXISTS "Company mobile read units" ON public.manufacturing_units;
  CREATE POLICY "Company mobile read units" ON public.manufacturing_units FOR SELECT
    USING (company_id = (SELECT company_id FROM public.current_active_company_employee()));
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;
