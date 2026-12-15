-- LUMEN: Payment tracking columns & atomic payment RPCs (idempotent, additive only).
-- Review and run this manually in the Supabase SQL Editor AFTER orders_setup.sql.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'unpaid';

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_provider text;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_reference text;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'orders_payment_status_check'
      AND conrelid = 'public.orders'::regclass
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_payment_status_check
      CHECK (payment_status IN ('unpaid', 'awaiting_verification', 'paid', 'failed', 'refunded'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_payment_status_created
  ON public.orders(payment_status, created_at DESC);

-- Read minimal order summary for server-side payment verification (since RLS blocks direct SELECT).
CREATE OR REPLACE FUNCTION public.get_order_for_payment(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order record;
BEGIN
  SELECT id, order_number, total_eur, status, payment_status, payment_provider
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.' USING ERRCODE = 'P0002';
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'total_eur', v_order.total_eur,
    'status', v_order.status,
    'payment_status', v_order.payment_status,
    'payment_provider', v_order.payment_provider
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_order_for_payment(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_order_for_payment(uuid) TO anon, authenticated;

-- Record verified payment outcome on an existing order.
CREATE OR REPLACE FUNCTION public.record_order_payment(
  p_order_id uuid,
  p_payment_provider text,
  p_payment_status text,
  p_payment_reference text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order record;
  v_next_order_status text;
BEGIN
  IF p_payment_status NOT IN ('unpaid', 'awaiting_verification', 'paid', 'failed', 'refunded') THEN
    RAISE EXCEPTION 'Invalid payment status.' USING ERRCODE = 'P0001';
  END IF;

  SELECT id, order_number, status, payment_status, total_eur
  INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.' USING ERRCODE = 'P0002';
  END IF;

  IF v_order.payment_status = 'paid' AND p_payment_status <> 'refunded' THEN
    RETURN jsonb_build_object(
      'order_id', v_order.id,
      'order_number', v_order.order_number,
      'status', v_order.status,
      'payment_status', v_order.payment_status,
      'total_eur', v_order.total_eur
    );
  END IF;

  v_next_order_status := CASE
    WHEN p_payment_status = 'paid' THEN 'confirmed'
    ELSE v_order.status
  END;

  UPDATE public.orders
  SET
    payment_method = CASE
      WHEN p_payment_provider IN ('cod', 'paypal', 'google_pay', 'crypto_usdt') THEN p_payment_provider
      ELSE payment_method
    END,
    payment_provider = left(trim(coalesce(p_payment_provider, '')), 64),
    payment_status = p_payment_status,
    payment_reference = NULLIF(left(trim(coalesce(p_payment_reference, '')), 180), ''),
    paid_at = CASE WHEN p_payment_status = 'paid' THEN coalesce(paid_at, now()) ELSE paid_at END,
    status = v_next_order_status
  WHERE id = p_order_id;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'order_number', v_order.order_number,
    'status', v_next_order_status,
    'payment_status', p_payment_status,
    'payment_provider', p_payment_provider,
    'payment_reference', p_payment_reference,
    'total_eur', v_order.total_eur
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.record_order_payment(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_order_payment(uuid, text, text, text) TO anon, authenticated;

-- Scheduled cleanup helper: release stock for abandoned unpaid online orders older than N minutes.
-- Call this from pg_cron or a scheduled Edge Function using service_role.
CREATE OR REPLACE FUNCTION public.release_expired_unpaid_orders(p_older_than_minutes integer DEFAULT 30)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order record;
  v_item record;
  v_released_count integer := 0;
BEGIN
  FOR v_order IN
    SELECT id
    FROM public.orders
    WHERE status = 'pending'
      AND payment_status IN ('unpaid', 'failed')
      AND coalesce(payment_provider, payment_method) <> 'cod'
      AND created_at < now() - make_interval(mins => greatest(p_older_than_minutes, 5))
    FOR UPDATE SKIP LOCKED
  LOOP
    FOR v_item IN
      SELECT product_id, quantity
      FROM public.order_items
      WHERE order_id = v_order.id
    LOOP
      UPDATE public.products
      SET stock = stock + v_item.quantity
      WHERE id = v_item.product_id;
    END LOOP;

    UPDATE public.orders
    SET status = 'cancelled'
    WHERE id = v_order.id;

    v_released_count := v_released_count + 1;
  END LOOP;

  RETURN v_released_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.release_expired_unpaid_orders(integer) FROM PUBLIC, anon, authenticated;
