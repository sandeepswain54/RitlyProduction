-- Run this SQL in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Create organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id TEXT UNIQUE NOT NULL,
  org_type TEXT NOT NULL CHECK (
    org_type IN (
      'Government Department',
      'NGO',
      'Educational Institution',
      'Healthcare Organization',
      'Company / Manufacturer',
      'Warehouse',
      'Logistic Partner'
    )
  ),
  org_name TEXT NOT NULL,
  registration_no TEXT NOT NULL,
  org_level TEXT DEFAULT '',
  state TEXT NOT NULL,
  district TEXT NOT NULL,
  address TEXT NOT NULL,
  focus_areas TEXT[] DEFAULT '{}',
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'under_review', 'approved', 'rejected')
  ),
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (
    payment_status IN ('unpaid', 'paid')
  ),
  selected_plan TEXT,
  stripe_session_id TEXT,
  amount_paid INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable Row Level Security & allow API access for prototype
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read organizations" ON public.organizations;
CREATE POLICY "Allow public read organizations"
  ON public.organizations FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow public insert organizations" ON public.organizations;
CREATE POLICY "Allow public insert organizations"
  ON public.organizations FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update organizations" ON public.organizations;
CREATE POLICY "Allow public update organizations"
  ON public.organizations FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- 3. Enable Realtime updates for Super Admin & Organization Portal
ALTER PUBLICATION supabase_realtime ADD TABLE public.organizations;

