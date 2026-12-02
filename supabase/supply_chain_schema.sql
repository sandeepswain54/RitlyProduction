-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- Creates all real-time Supply Chain, Inventory, Logistics, Healthcare, NGO, and Institution tables.

-- 1. Products (Manufacturer Catalog)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Sanitary Pads',
  product_type TEXT NOT NULL DEFAULT 'Disposable',
  brand TEXT DEFAULT 'Ritly Care',
  pack_size INTEGER DEFAULT 6,
  unit TEXT DEFAULT 'Packet',
  description TEXT DEFAULT '',
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Production Batches (Manufacturer)
CREATE TABLE IF NOT EXISTS public.batches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  product_id UUID,
  product_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  mfg_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  available_qty INTEGER NOT NULL DEFAULT 0,
  dispatched_qty INTEGER NOT NULL DEFAULT 0,
  unit_location TEXT DEFAULT 'Main Plant',
  quality_status TEXT DEFAULT 'Approved' CHECK (quality_status IN ('Approved', 'Under Testing', 'Rejected')),
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Purchase Orders (Government / NGO -> Manufacturer -> Warehouse)
CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  po_number TEXT UNIQUE NOT NULL,
  buyer_org_id UUID NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_type TEXT NOT NULL,
  manufacturer_org_id UUID,
  manufacturer_name TEXT NOT NULL,
  warehouse_org_id UUID,
  warehouse_name TEXT DEFAULT 'Central Warehouse',
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  order_value NUMERIC(12,2) DEFAULT 0,
  fulfillment_pct INTEGER DEFAULT 0,
  status TEXT DEFAULT 'New' CHECK (status IN ('New', 'In Progress', 'In Transit', 'Delivered', 'Completed', 'Cancelled')),
  expected_delivery DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Warehouse Stock (Batch-wise Inventory at Warehouses)
CREATE TABLE IF NOT EXISTS public.warehouse_stock (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  warehouse_org_id UUID NOT NULL,
  warehouse_name TEXT NOT NULL,
  batch_no TEXT NOT NULL,
  product_name TEXT NOT NULL,
  mfg_date DATE,
  expiry_date DATE,
  total_qty INTEGER NOT NULL DEFAULT 0,
  allocated_qty INTEGER NOT NULL DEFAULT 0,
  available_qty INTEGER NOT NULL DEFAULT 0,
  aisle_location TEXT DEFAULT 'Aisle A-01',
  status TEXT DEFAULT 'Available',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Supply Requests (Institution / NGO / Healthcare -> Warehouse / Govt)
CREATE TABLE IF NOT EXISTS public.supply_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_no TEXT UNIQUE NOT NULL,
  requester_org_id UUID NOT NULL,
  requester_name TEXT NOT NULL,
  requester_type TEXT NOT NULL,
  warehouse_org_id UUID,
  warehouse_name TEXT DEFAULT 'Central Warehouse',
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  district TEXT DEFAULT 'Bhubaneswar',
  status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Allocated', 'In Transit', 'Delivered', 'Rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Shipments (Logistics Partner Tracking & e-POD)
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shipment_no TEXT UNIQUE NOT NULL,
  reference_no TEXT NOT NULL,
  reference_type TEXT NOT NULL DEFAULT 'PO' CHECK (reference_type IN ('PO', 'SUPPLY_REQUEST')),
  origin_name TEXT NOT NULL,
  origin_lat DOUBLE PRECISION DEFAULT 20.2961,
  origin_lng DOUBLE PRECISION DEFAULT 85.8245,
  destination_name TEXT NOT NULL,
  dest_lat DOUBLE PRECISION DEFAULT 20.4625,
  dest_lng DOUBLE PRECISION DEFAULT 85.8830,
  destination_org_id UUID,
  logistics_org_id UUID,
  logistics_name TEXT DEFAULT 'Assigned Logistics Partner',
  vehicle_no TEXT DEFAULT 'OD-02-AB-1024',
  driver_name TEXT DEFAULT 'Fleet Driver',
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  status TEXT DEFAULT 'Dispatched' CHECK (status IN ('Dispatched', 'Picked Up', 'In Transit', 'Delivered', 'Delayed')),
  pod_note TEXT DEFAULT '',
  expected_delivery DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Fleet Vehicles (Logistics Partner)
CREATE TABLE IF NOT EXISTS public.fleet_vehicles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  vehicle_no TEXT NOT NULL,
  driver_name TEXT NOT NULL,
  driver_phone TEXT DEFAULT '',
  route_zone TEXT DEFAULT 'Central Zone',
  status TEXT DEFAULT 'In Operation' CHECK (status IN ('In Operation', 'Maintenance', 'Idle')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Beneficiary & Program Logs (Institution / NGO / Healthcare)
CREATE TABLE IF NOT EXISTS public.beneficiary_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  org_type TEXT NOT NULL,
  log_type TEXT NOT NULL DEFAULT 'Distribution',
  title TEXT NOT NULL,
  beneficiary_count INTEGER DEFAULT 0,
  product_name TEXT DEFAULT 'Sanitary Pads',
  quantity_used INTEGER DEFAULT 0,
  district TEXT DEFAULT 'Bhubaneswar',
  notes TEXT DEFAULT '',
  log_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Healthcare Consultations
CREATE TABLE IF NOT EXISTS public.consultations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  visit_id TEXT NOT NULL,
  patient_age_group TEXT DEFAULT '15 - 19 yrs',
  service_type TEXT NOT NULL,
  follow_up BOOLEAN DEFAULT true,
  notes TEXT DEFAULT '',
  visit_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Grievances & Support
CREATE TABLE IF NOT EXISTS public.grievances (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID NOT NULL,
  org_name TEXT NOT NULL,
  org_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT DEFAULT 'Normal',
  status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'In Review', 'Resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS & permissive policies for prototype real-time sync
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'products', 'batches', 'purchase_orders', 'warehouse_stock',
    'supply_requests', 'shipments', 'fleet_vehicles',
    'beneficiary_logs', 'consultations', 'grievances'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('DROP POLICY IF EXISTS "Allow all %I" ON public.%I;', t, t);
    EXECUTE format('CREATE POLICY "Allow all %I" ON public.%I FOR ALL USING (true) WITH CHECK (true);', t, t);
    EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t);
  END LOOP;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

