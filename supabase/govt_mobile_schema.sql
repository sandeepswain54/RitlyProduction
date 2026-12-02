-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- Safe, additive migration for Government Mobile App (District, Field, Inspection Officers)
-- Does NOT modify or delete existing data.

-- 1. Government Employees (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.govt_employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  govt_org_id UUID NOT NULL,
  employee_id TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  designation TEXT NOT NULL DEFAULT 'Officer',
  role TEXT NOT NULL CHECK (role IN ('District Officer', 'Field Officer', 'Inspection Officer')),
  state TEXT NOT NULL DEFAULT 'Odisha',
  district TEXT NOT NULL,
  block TEXT DEFAULT '',
  assigned_institutions TEXT[] DEFAULT '{}',
  reporting_officer TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Field & Inspection Task Assignments
CREATE TABLE IF NOT EXISTS public.field_tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  task_code TEXT UNIQUE NOT NULL,
  govt_org_id UUID NOT NULL,
  assigned_to_employee_id UUID NOT NULL REFERENCES public.govt_employees(id) ON DELETE CASCADE,
  assigned_to_name TEXT NOT NULL,
  assigned_role TEXT NOT NULL CHECK (assigned_role IN ('District Officer', 'Field Officer', 'Inspection Officer')),
  institution_org_id UUID,
  institution_name TEXT NOT NULL,
  institution_type TEXT DEFAULT 'Educational Institution',
  district TEXT NOT NULL,
  block TEXT DEFAULT '',
  address TEXT DEFAULT '',
  contact_person TEXT DEFAULT '',
  task_type TEXT NOT NULL CHECK (task_type IN ('Field Visit', 'Stock Survey', 'Inspection', 'Shortage Follow-up', 'Awareness Drive')),
  priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Urgent')),
  deadline DATE,
  instructions TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
    status IN ('Assigned', 'Accepted', 'In Progress', 'Submitted', 'Under Review', 'Approved', 'Rejected', 'Overdue', 'Cancelled')
  ),
  created_by TEXT DEFAULT 'Government Admin',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Field Visit & Stock Survey Reports (Field Officer)
CREATE TABLE IF NOT EXISTS public.field_visit_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  report_code TEXT UNIQUE NOT NULL,
  govt_org_id UUID NOT NULL,
  task_id UUID REFERENCES public.field_tasks(id) ON DELETE SET NULL,
  employee_id UUID NOT NULL REFERENCES public.govt_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  institution_org_id UUID,
  institution_name TEXT NOT NULL,
  institution_type TEXT DEFAULT 'Educational Institution',
  district TEXT NOT NULL,
  block TEXT DEFAULT '',
  visit_at TIMESTAMPTZ DEFAULT NOW(),
  product_category TEXT NOT NULL DEFAULT 'Sanitary Pads',
  products_available BOOLEAN DEFAULT true,
  available_qty INTEGER NOT NULL DEFAULT 0,
  distributed_qty INTEGER NOT NULL DEFAULT 0,
  near_expiry_qty INTEGER NOT NULL DEFAULT 0,
  expired_qty INTEGER NOT NULL DEFAULT 0,
  has_shortage BOOLEAN DEFAULT false,
  shortage_details TEXT DEFAULT '',
  remarks TEXT DEFAULT '',
  photo_urls TEXT[] DEFAULT '{}',
  review_status TEXT NOT NULL DEFAULT 'Submitted' CHECK (review_status IN ('Submitted', 'Under Review', 'Approved', 'Rejected')),
  reviewer_remarks TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Official Inspection Reports (Inspection Officer)
CREATE TABLE IF NOT EXISTS public.inspection_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  inspection_code TEXT UNIQUE NOT NULL,
  govt_org_id UUID NOT NULL,
  task_id UUID REFERENCES public.field_tasks(id) ON DELETE SET NULL,
  employee_id UUID NOT NULL REFERENCES public.govt_employees(id) ON DELETE CASCADE,
  employee_name TEXT NOT NULL,
  institution_org_id UUID,
  institution_name TEXT NOT NULL,
  district TEXT NOT NULL,
  block TEXT DEFAULT '',
  recorded_stock INTEGER NOT NULL DEFAULT 0,
  verified_stock INTEGER NOT NULL DEFAULT 0,
  discrepancy INTEGER GENERATED ALWAYS AS (verified_stock - recorded_stock) STORED,
  expiry_status TEXT NOT NULL DEFAULT 'Good',
  damaged_qty INTEGER NOT NULL DEFAULT 0,
  register_verified BOOLEAN DEFAULT true,
  observations TEXT DEFAULT '',
  outcome TEXT NOT NULL CHECK (
    outcome IN ('Verified', 'Discrepancy Found', 'Shortage Found', 'Further Verification Required')
  ),
  evidence_urls TEXT[] DEFAULT '{}',
  corrective_action TEXT DEFAULT '',
  review_status TEXT NOT NULL DEFAULT 'Submitted' CHECK (review_status IN ('Submitted', 'Reviewed', 'Action Taken')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Public Menstrual Health Awareness Content (No login required to read)
CREATE TABLE IF NOT EXISTS public.awareness_content (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Basics',
      'Hygiene',
      'Cycle Education',
      'Products',
      'Safe Usage',
      'Myths & Facts',
      'FAQ',
      'Video',
      'Quiz'
    )
  ),
  language TEXT NOT NULL DEFAULT 'English',
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  media_url TEXT DEFAULT '',
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_govt_emp_auth ON public.govt_employees(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_govt_emp_district ON public.govt_employees(district, role);
CREATE INDEX IF NOT EXISTS idx_field_tasks_emp ON public.field_tasks(assigned_to_employee_id, status);
CREATE INDEX IF NOT EXISTS idx_field_tasks_district ON public.field_tasks(district, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_field_reports_district ON public.field_visit_reports(district, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inspection_reports_district ON public.inspection_reports(district, created_at DESC);

-- Storage bucket for Field & Inspection Photo Evidence
INSERT INTO storage.buckets (id, name, public)
VALUES ('field-evidence', 'field-evidence', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read field-evidence" ON storage.objects;
CREATE POLICY "Public read field-evidence"
  ON storage.objects FOR SELECT USING (bucket_id = 'field-evidence');

DROP POLICY IF EXISTS "Authenticated upload field-evidence" ON storage.objects;
CREATE POLICY "Authenticated upload field-evidence"
  ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'field-evidence');

-- Row Level Security Policies
ALTER TABLE public.govt_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.field_visit_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.awareness_content ENABLE ROW LEVEL SECURITY;

-- Helper function: fetch active employee row for current Supabase Auth user
CREATE OR REPLACE FUNCTION public.current_active_govt_employee()
RETURNS public.govt_employees
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT * FROM public.govt_employees
  WHERE auth_user_id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

-- govt_employees policies
DROP POLICY IF EXISTS "Web server & self employee read" ON public.govt_employees;
CREATE POLICY "Web server & self employee read"
  ON public.govt_employees FOR SELECT
  USING (
    auth.uid() IS NULL
    OR auth_user_id = auth.uid()
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

DROP POLICY IF EXISTS "Web server manage employees" ON public.govt_employees;
CREATE POLICY "Web server manage employees"
  ON public.govt_employees FOR ALL
  USING (auth.uid() IS NULL)
  WITH CHECK (auth.uid() IS NULL);

-- field_tasks policies
DROP POLICY IF EXISTS "Scoped field tasks read" ON public.field_tasks;
CREATE POLICY "Scoped field tasks read"
  ON public.field_tasks FOR SELECT
  USING (
    auth.uid() IS NULL
    OR assigned_to_employee_id = (SELECT id FROM public.current_active_govt_employee())
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

DROP POLICY IF EXISTS "Employee update own task status" ON public.field_tasks;
CREATE POLICY "Employee update own task status"
  ON public.field_tasks FOR UPDATE
  USING (
    auth.uid() IS NULL
    OR assigned_to_employee_id = (SELECT id FROM public.current_active_govt_employee())
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

DROP POLICY IF EXISTS "Web & District Officer insert tasks" ON public.field_tasks;
CREATE POLICY "Web & District Officer insert tasks"
  ON public.field_tasks FOR INSERT
  WITH CHECK (
    auth.uid() IS NULL
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

-- field_visit_reports policies
DROP POLICY IF EXISTS "Scoped field reports read" ON public.field_visit_reports;
CREATE POLICY "Scoped field reports read"
  ON public.field_visit_reports FOR SELECT
  USING (
    auth.uid() IS NULL
    OR employee_id = (SELECT id FROM public.current_active_govt_employee())
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

DROP POLICY IF EXISTS "Field officer insert report" ON public.field_visit_reports;
CREATE POLICY "Field officer insert report"
  ON public.field_visit_reports FOR INSERT
  WITH CHECK (
    auth.uid() IS NULL
    OR employee_id = (SELECT id FROM public.current_active_govt_employee())
  );

DROP POLICY IF EXISTS "Web & District Officer review report" ON public.field_visit_reports;
CREATE POLICY "Web & District Officer review report"
  ON public.field_visit_reports FOR UPDATE
  USING (
    auth.uid() IS NULL
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

-- inspection_reports policies
DROP POLICY IF EXISTS "Scoped inspection reports read" ON public.inspection_reports;
CREATE POLICY "Scoped inspection reports read"
  ON public.inspection_reports FOR SELECT
  USING (
    auth.uid() IS NULL
    OR employee_id = (SELECT id FROM public.current_active_govt_employee())
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

DROP POLICY IF EXISTS "Inspection officer insert report" ON public.inspection_reports;
CREATE POLICY "Inspection officer insert report"
  ON public.inspection_reports FOR INSERT
  WITH CHECK (
    auth.uid() IS NULL
    OR employee_id = (SELECT id FROM public.current_active_govt_employee())
  );

DROP POLICY IF EXISTS "Web & District Officer update inspection" ON public.inspection_reports;
CREATE POLICY "Web & District Officer update inspection"
  ON public.inspection_reports FOR UPDATE
  USING (
    auth.uid() IS NULL
    OR (
      (SELECT role FROM public.current_active_govt_employee()) = 'District Officer'
      AND district = (SELECT district FROM public.current_active_govt_employee())
    )
  );

-- awareness_content policies (Public read without login!)
DROP POLICY IF EXISTS "Public read published awareness" ON public.awareness_content;
CREATE POLICY "Public read published awareness"
  ON public.awareness_content FOR SELECT
  USING (is_published = true OR auth.uid() IS NULL);

DROP POLICY IF EXISTS "Web manage awareness" ON public.awareness_content;
CREATE POLICY "Web manage awareness"
  ON public.awareness_content FOR ALL
  USING (auth.uid() IS NULL)
  WITH CHECK (auth.uid() IS NULL);

-- Enable Realtime on all new tables
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'govt_employees', 'field_tasks', 'field_visit_reports', 'inspection_reports', 'awareness_content'
  ]
  LOOP
    EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t);
  END LOOP;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Seed default published Awareness Content (safe upsert only if empty)
INSERT INTO public.awareness_content (title, category, language, summary, body, is_published)
SELECT 'Understanding Menstrual Health Basics', 'Basics', 'English',
  'Learn about the menstrual cycle, normal duration, and healthy habits.',
  'Menstruation is a natural biological process typically occurring every 21 to 35 days and lasting 3 to 7 days. Maintaining proper hygiene, tracking cycles, and eating iron-rich foods support overall well-being.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.awareness_content);

INSERT INTO public.awareness_content (title, category, language, summary, body, is_published)
SELECT 'Safe Sanitary Product Usage & Disposal', 'Safe Usage', 'English',
  'How often to change pads or cups and safe disposal practices.',
  'Change sanitary pads every 4 to 6 hours to prevent irritation and infection. Wash reusable cloth pads with mild soap and dry in direct sunlight. Wrap used disposable pads in paper and place them in covered bins.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.awareness_content WHERE category = 'Safe Usage');

INSERT INTO public.awareness_content (title, category, language, summary, body, is_published)
SELECT 'Myths vs Facts About Menstruation', 'Myths & Facts', 'English',
  'Evidence-based facts replacing common cultural misconceptions.',
  'Myth: Exercise should be avoided during periods. Fact: Light exercise and stretching actually help reduce cramps and improve mood. Myth: Period blood is impure. Fact: It is normal uterine tissue and blood.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.awareness_content WHERE category = 'Myths & Facts');

