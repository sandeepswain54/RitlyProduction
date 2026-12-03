-- ============================================================================
-- RitlyProduction: Task Completion Photo Proof + Gemini AI Verification
-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

ALTER TABLE public.org_operational_tasks
  ADD COLUMN IF NOT EXISTS proof_photo_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS proof_submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS proof_notes TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS ai_verified BOOLEAN,
  ADD COLUMN IF NOT EXISTS ai_confidence TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS ai_verification_result TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS ai_verified_at TIMESTAMPTZ;

