-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- Normalized Company / Manufacturer Portal Schema, Indexes, RLS, and Storage Buckets

-- 1. Extend existing products table
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS material TEXT DEFAULT 'Organic Cotton & Cellulose',
  ADD COLUMN IF NOT EXISTS dimensions TEXT DEFAULT '240mm Regular',
  ADD COLUMN IF NOT EXISTS absorbency TEXT DEFAULT 'High (Up to 8 hrs)',
  ADD COLUMN IF NOT EXISTS units_per_packet INTEGER DEFAULT 6,
  ADD COLUMN IF NOT EXISTS packets_per_carton INTEGER DEFAULT 40,
  ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS specifications_json JSONB DEFAULT '{}'::jsonb;

-- 2. Extend existing batches table
ALTER TABLE public.batches
  ADD COLUMN IF NOT EXISTS pack_size INTEGER DEFAULT 6,
  ADD COLUMN IF NOT EXISTS total_units INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS document_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS remarks TEXT DEFAULT '';

-- 3. Batch History (Audit trail for every batch change)
CREATE TABLE IF NOT EXISTS public.batch_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  batch_id UUID NOT NULL,
  batch_no TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT DEFAULT '',
  performed_by TEXT DEFAULT 'Company Admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Contracts (Multi-order supply agreements)
CREATE TABLE IF NOT EXISTS public.contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  contract_number TEXT UNIQUE NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_type TEXT NOT NULL DEFAULT 'Government',
  contract_type TEXT DEFAULT 'Annual Supply',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  products_covered TEXT NOT NULL,
  agreed_quantity INTEGER NOT NULL DEFAULT 0,
  unit_price NUMERIC(10,2) DEFAULT 0,
  total_value NUMERIC(14,2) DEFAULT 0,
  payment_terms TEXT DEFAULT 'Net 30 Days',
  delivery_conditions TEXT DEFAULT 'Warehouse Delivery',
  document_url TEXT DEFAULT '',
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Expiring Soon', 'Expired', 'Draft', 'Terminated')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Extend purchase_orders with contract & order details
ALTER TABLE public.purchase_orders
  ADD COLUMN IF NOT EXISTS contract_id UUID,
  ADD COLUMN IF NOT EXISTS variant TEXT DEFAULT 'Standard',
  ADD COLUMN IF NOT EXISTS unit_price NUMERIC(10,2) DEFAULT 20,
  ADD COLUMN IF NOT EXISTS delivery_address TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS document_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS remarks TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS required_delivery_date DATE;

-- 6. Transaction-based Stock Movements Ledger
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  product_id UUID,
  batch_id UUID,
  batch_no TEXT NOT NULL,
  product_name TEXT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (
    transaction_type IN (
      'Production Receipt',
      'Order Reservation',
      'Dispatch',
      'Delivery Confirmation',
      'Return',
      'Stock Transfer',
      'Damage Adjustment',
      'Expiry Adjustment',
      'Manual Correction'
    )
  ),
  quantity INTEGER NOT NULL,
  reference_number TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  performed_by TEXT DEFAULT 'Company Admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Quality Inspections
CREATE TABLE IF NOT EXISTS public.quality_inspections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  batch_id UUID NOT NULL,
  batch_no TEXT NOT NULL,
  product_name TEXT NOT NULL,
  test_type TEXT NOT NULL,
  testing_lab TEXT DEFAULT 'In-House QC Lab',
  inspection_date DATE DEFAULT CURRENT_DATE,
  test_parameters TEXT DEFAULT '',
  expected_spec TEXT DEFAULT '',
  actual_result TEXT DEFAULT '',
  result TEXT DEFAULT 'In Progress' CHECK (result IN ('Pass', 'Fail', 'In Progress')),
  quality_officer TEXT DEFAULT 'Quality Manager',
  remarks TEXT DEFAULT '',
  report_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Compliance Documents
CREATE TABLE IF NOT EXISTS public.compliance_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  license_no TEXT DEFAULT '',
  issued_date DATE,
  expiry_date DATE,
  file_url TEXT DEFAULT '',
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Expiring Soon', 'Expired')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Manufacturing Units
CREATE TABLE IF NOT EXISTS public.manufacturing_units (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  unit_name TEXT NOT NULL,
  unit_address TEXT NOT NULL,
  capacity_per_month INTEGER DEFAULT 100000,
  products_manufactured TEXT DEFAULT 'Sanitary Pads',
  operational_status TEXT DEFAULT 'Operational' CHECK (operational_status IN ('Operational', 'Maintenance', 'Inactive')),
  contact_details TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Company Users & RBAC Roles
CREATE TABLE IF NOT EXISTS public.company_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (
    role IN (
      'Company Admin',
      'Production Manager',
      'Inventory Manager',
      'Order Manager',
      'Dispatch Manager',
      'Quality Manager',
      'Finance / Reports Manager'
    )
  ),
  is_active BOOLEAN DEFAULT true,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. API Integrations & Sync Logs
CREATE TABLE IF NOT EXISTS public.api_integrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  name TEXT NOT NULL,
  system_type TEXT DEFAULT 'ERP Webhook',
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Revoked')),
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.api_sync_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  integration_id UUID,
  endpoint TEXT NOT NULL,
  status_code INTEGER DEFAULT 200,
  summary TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Company Profile extra fields on organizations
ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS gst_number TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS website TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logo_url TEXT DEFAULT '';

-- Indexes for fast company-scoped queries
CREATE INDEX IF NOT EXISTS idx_products_company ON public.products(org_id);
CREATE INDEX IF NOT EXISTS idx_batches_company ON public.batches(org_id);
CREATE INDEX IF NOT EXISTS idx_batches_expiry ON public.batches(expiry_date);
CREATE INDEX IF NOT EXISTS idx_batch_history_company ON public.batch_history(company_id, batch_id);
CREATE INDEX IF NOT EXISTS idx_contracts_company ON public.contracts(company_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_company ON public.stock_movements(company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quality_inspections_company ON public.quality_inspections(company_id, batch_id);
CREATE INDEX IF NOT EXISTS idx_compliance_docs_company ON public.compliance_documents(company_id);
CREATE INDEX IF NOT EXISTS idx_mfg_units_company ON public.manufacturing_units(company_id);
CREATE INDEX IF NOT EXISTS idx_company_users_company ON public.company_users(company_id);

-- Enable RLS & Realtime on all new tables
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'batch_history', 'contracts', 'stock_movements',
    'quality_inspections', 'compliance_documents', 'manufacturing_units',
    'company_users', 'api_integrations', 'api_sync_logs'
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

-- Storage Buckets for Company Portal Documents & Images
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('product-images', 'product-images', true),
  ('batch-documents', 'batch-documents', true),
  ('quality-reports', 'quality-reports', true),
  ('compliance-documents', 'compliance-documents', true),
  ('contract-documents', 'contract-documents', true),
  ('dispatch-documents', 'dispatch-documents', true),
  ('delivery-proofs', 'delivery-proofs', true),
  ('company-documents', 'company-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies (Allow authenticated/server uploads & reads)
DO $$
DECLARE
  b TEXT;
BEGIN
  FOREACH b IN ARRAY ARRAY[
    'product-images', 'batch-documents', 'quality-reports',
    'compliance-documents', 'contract-documents', 'dispatch-documents',
    'delivery-proofs', 'company-documents'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', 'Public read ' || b);
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR SELECT USING (bucket_id = %L);', 'Public read ' || b, b);
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', 'Allow upload ' || b);
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR INSERT WITH CHECK (bucket_id = %L);', 'Allow upload ' || b, b);
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects;', 'Allow delete ' || b);
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR DELETE USING (bucket_id = %L);', 'Allow delete ' || b, b);
  END LOOP;
END $$;

