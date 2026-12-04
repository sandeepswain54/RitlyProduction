-- Fix: Ensure all columns used by confirm_company_dispatch exist on public.shipments and public.stock_movements
ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS proof_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS dispatched_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS vehicle_no TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS driver_name TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS logistics_name TEXT DEFAULT '';

ALTER TABLE public.stock_movements
  ADD COLUMN IF NOT EXISTS movement_type TEXT DEFAULT 'Outward Dispatch',
  ADD COLUMN IF NOT EXISTS reference_no TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';

ALTER TABLE public.stock_movements
  ALTER COLUMN transaction_type DROP NOT NULL;
