-- Run this in Supabase Dashboard -> SQL Editor -> New Query
-- Updates the existing organizations table constraint to allow the 3 new organization types
-- without deleting any existing rows.

ALTER TABLE public.organizations
  DROP CONSTRAINT IF EXISTS organizations_org_type_check;

ALTER TABLE public.organizations
  ADD CONSTRAINT organizations_org_type_check CHECK (
    org_type IN (
      'Government Department',
      'NGO',
      'Educational Institution',
      'Healthcare Organization',
      'Company / Manufacturer',
      'Warehouse',
      'Logistic Partner'
    )
  );

