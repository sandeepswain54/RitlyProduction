-- Fix: Add proof_url column to public.shipments used by confirm_company_dispatch RPC
ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS proof_url TEXT DEFAULT '';

