-- ============================================================================
-- RitlyProduction: QR-Based End-to-End Product Batch Traceability
-- Run this SQL in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Extend batches with secure non-guessable QR token & status
ALTER TABLE public.batches
  ADD COLUMN IF NOT EXISTS qr_token TEXT UNIQUE DEFAULT encode(gen_random_bytes(12), 'hex'),
  ADD COLUMN IF NOT EXISTS qr_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS qr_status TEXT DEFAULT 'Active' CHECK (
    qr_status IN ('Active', 'Revoked', 'Expired', 'Depleted')
  ),
  ADD COLUMN IF NOT EXISTS qr_generated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE public.batches
SET
  qr_token = COALESCE(NULLIF(qr_token, ''), encode(gen_random_bytes(12), 'hex')),
  qr_url = COALESCE(NULLIF(qr_url, ''), '/verify/batch/' || COALESCE(NULLIF(qr_token, ''), id::TEXT)),
  qr_generated_at = COALESCE(qr_generated_at, created_at, NOW())
WHERE qr_token IS NULL OR qr_token = '' OR qr_url = '';

-- 2. End-to-End Batch Journey Events
CREATE TABLE IF NOT EXISTS public.batch_journey_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  batch_no TEXT NOT NULL,
  qr_token TEXT DEFAULT '',
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'BATCH_CREATED',
      'QUALITY_APPROVED',
      'QUALITY_REJECTED',
      'DISPATCH_CREATED',
      'PICKED_UP',
      'WAREHOUSE_RECEIVED',
      'DISCREPANCY_RECORDED',
      'STOCK_ALLOCATED',
      'SHIPMENT_DELIVERED',
      'INSTITUTION_RECEIVED',
      'NGO_RECEIVED',
      'HEALTHCARE_VERIFIED',
      'QR_SCANNED'
    )
  ),
  org_id UUID,
  org_name TEXT NOT NULL DEFAULT '',
  org_type TEXT NOT NULL DEFAULT '',
  actor_id UUID,
  actor_name TEXT NOT NULL DEFAULT 'System',
  actor_role TEXT DEFAULT '',
  location TEXT DEFAULT '',
  district TEXT DEFAULT '',
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  discrepancy_qty INTEGER NOT NULL DEFAULT 0 CHECK (discrepancy_qty >= 0),
  reference_code TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_batch_journey_batch_id ON public.batch_journey_events(batch_id, created_at);
CREATE INDEX IF NOT EXISTS idx_batch_journey_batch_no ON public.batch_journey_events(batch_no);

-- 3. QR Scan Audit Logs
CREATE TABLE IF NOT EXISTS public.batch_scan_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id UUID REFERENCES public.batches(id) ON DELETE CASCADE,
  batch_no TEXT NOT NULL DEFAULT '',
  qr_token TEXT NOT NULL DEFAULT '',
  scanned_by_org_id UUID,
  scanned_by_name TEXT NOT NULL DEFAULT '',
  scanned_by_role TEXT NOT NULL DEFAULT '',
  scan_action TEXT NOT NULL DEFAULT 'VERIFY',
  scan_result TEXT NOT NULL CHECK (
    scan_result IN ('Verified', 'Expired', 'Rejected', 'Unauthorized', 'Duplicate Blocked')
  ),
  quantity INTEGER DEFAULT 0,
  location TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Atomic Server-Side RPC for QR Scan & Journey Event Recording
CREATE OR REPLACE FUNCTION public.record_batch_qr_action(
  p_qr_token TEXT,
  p_event_type TEXT,
  p_org_id UUID,
  p_org_name TEXT,
  p_org_type TEXT,
  p_actor_id UUID,
  p_actor_name TEXT,
  p_actor_role TEXT,
  p_location TEXT,
  p_district TEXT,
  p_quantity INTEGER,
  p_discrepancy_qty INTEGER DEFAULT 0,
  p_reference_code TEXT DEFAULT '',
  p_notes TEXT DEFAULT '',
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_batch RECORD;
  v_existing RECORD;
  v_event_id UUID;
  v_scan_result TEXT := 'Verified';
BEGIN
  IF p_quantity < 0 OR COALESCE(p_discrepancy_qty, 0) < 0 THEN
    RAISE EXCEPTION 'Quantities cannot be negative.';
  END IF;

  -- Locate batch by qr_token or batch_no
  SELECT * INTO v_batch
  FROM public.batches
  WHERE qr_token = p_qr_token OR batch_no = p_qr_token
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Invalid or unrecognized batch QR code.');
  END IF;

  -- Check duplicate idempotency key
  IF p_idempotency_key IS NOT NULL AND p_idempotency_key <> '' THEN
    SELECT id INTO v_existing
    FROM public.batch_journey_events
    WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      INSERT INTO public.batch_scan_logs (
        batch_id, batch_no, qr_token, scanned_by_org_id, scanned_by_name,
        scanned_by_role, scan_action, scan_result, quantity, location
      ) VALUES (
        v_batch.id, v_batch.batch_no, v_batch.qr_token, p_org_id, p_actor_name,
        p_actor_role, p_event_type, 'Duplicate Blocked', p_quantity, COALESCE(p_location, '')
      );
      RETURN jsonb_build_object('ok', true, 'duplicate', true, 'batch_no', v_batch.batch_no);
    END IF;
  END IF;

  -- Flag rejected or expired batches
  IF v_batch.quality_status = 'Rejected' OR v_batch.qr_status = 'Revoked' THEN
    v_scan_result := 'Rejected';
    INSERT INTO public.batch_scan_logs (
      batch_id, batch_no, qr_token, scanned_by_org_id, scanned_by_name,
      scanned_by_role, scan_action, scan_result, quantity, location
    ) VALUES (
      v_batch.id, v_batch.batch_no, v_batch.qr_token, p_org_id, p_actor_name,
      p_actor_role, p_event_type, v_scan_result, p_quantity, COALESCE(p_location, '')
    );
    RETURN jsonb_build_object('ok', false, 'scan_result', 'Rejected', 'error', 'Batch ' || v_batch.batch_no || ' is Rejected/Revoked and cannot be processed.');
  END IF;

  IF v_batch.expiry_date IS NOT NULL AND v_batch.expiry_date <= CURRENT_DATE THEN
    v_scan_result := 'Expired';
    UPDATE public.batches SET qr_status = 'Expired' WHERE id = v_batch.id;
    INSERT INTO public.batch_scan_logs (
      batch_id, batch_no, qr_token, scanned_by_org_id, scanned_by_name,
      scanned_by_role, scan_action, scan_result, quantity, location
    ) VALUES (
      v_batch.id, v_batch.batch_no, v_batch.qr_token, p_org_id, p_actor_name,
      p_actor_role, p_event_type, v_scan_result, p_quantity, COALESCE(p_location, '')
    );
    IF p_event_type <> 'QR_SCANNED' THEN
      RETURN jsonb_build_object('ok', false, 'scan_result', 'Expired', 'error', 'Batch ' || v_batch.batch_no || ' expired on ' || v_batch.expiry_date || '.');
    END IF;
  END IF;

  INSERT INTO public.batch_journey_events (
    batch_id, batch_no, qr_token, event_type, org_id, org_name, org_type,
    actor_id, actor_name, actor_role, location, district, quantity,
    discrepancy_qty, reference_code, notes, idempotency_key
  ) VALUES (
    v_batch.id, v_batch.batch_no, v_batch.qr_token, p_event_type,
    p_org_id, COALESCE(p_org_name, ''), COALESCE(p_org_type, ''),
    p_actor_id, COALESCE(p_actor_name, 'Staff'), COALESCE(p_actor_role, ''),
    COALESCE(p_location, ''), COALESCE(p_district, ''), p_quantity,
    COALESCE(p_discrepancy_qty, 0), COALESCE(p_reference_code, ''),
    COALESCE(p_notes, ''), NULLIF(p_idempotency_key, '')
  )
  RETURNING id INTO v_event_id;

  INSERT INTO public.batch_scan_logs (
    batch_id, batch_no, qr_token, scanned_by_org_id, scanned_by_name,
    scanned_by_role, scan_action, scan_result, quantity, location
  ) VALUES (
    v_batch.id, v_batch.batch_no, v_batch.qr_token, p_org_id, p_actor_name,
    p_actor_role, p_event_type, v_scan_result, p_quantity, COALESCE(p_location, '')
  );

  -- Update warehouse_stock when warehouse receives batch via QR
  IF p_event_type = 'WAREHOUSE_RECEIVED' AND p_quantity > 0 THEN
    INSERT INTO public.warehouse_stock (
      warehouse_org_id, warehouse_name, product_name, batch_no,
      available_qty, allocated_qty, expiry_date, status
    )
    VALUES (
      p_org_id, COALESCE(NULLIF(p_org_name, ''), 'Warehouse'),
      v_batch.product_name, v_batch.batch_no, p_quantity, 0, v_batch.expiry_date, 'In Stock'
    )
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'event_id', v_event_id,
    'batch_id', v_batch.id,
    'batch_no', v_batch.batch_no,
    'scan_result', v_scan_result
  );
END;
$$;

-- 5. Row Level Security (RLS)
ALTER TABLE public.batch_journey_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_scan_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow read batch journey events" ON public.batch_journey_events;
CREATE POLICY "Allow read batch journey events"
  ON public.batch_journey_events FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow insert batch journey events" ON public.batch_journey_events;
CREATE POLICY "Allow insert batch journey events"
  ON public.batch_journey_events FOR INSERT
  WITH CHECK (
    auth.uid() IS NULL
    OR org_id = public.current_employee_org_id()
    OR EXISTS (SELECT 1 FROM public.company_employees WHERE auth_user_id = auth.uid() AND is_active = true)
    OR EXISTS (SELECT 1 FROM public.govt_employees WHERE auth_user_id = auth.uid() AND is_active = true)
  );

DROP POLICY IF EXISTS "Allow read batch scan logs" ON public.batch_scan_logs;
CREATE POLICY "Allow read batch scan logs"
  ON public.batch_scan_logs FOR SELECT
  USING (
    auth.uid() IS NULL
    OR scanned_by_org_id = public.current_employee_org_id()
    OR EXISTS (SELECT 1 FROM public.govt_employees WHERE auth_user_id = auth.uid() AND is_active = true)
    OR EXISTS (SELECT 1 FROM public.company_employees WHERE auth_user_id = auth.uid() AND is_active = true)
  );

DROP POLICY IF EXISTS "Allow insert batch scan logs" ON public.batch_scan_logs;
CREATE POLICY "Allow insert batch scan logs"
  ON public.batch_scan_logs FOR INSERT
  WITH CHECK (true);

-- 6. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.batch_journey_events;
ALTER PUBLICATION supabase_realtime ADD TABLE public.batch_scan_logs;

