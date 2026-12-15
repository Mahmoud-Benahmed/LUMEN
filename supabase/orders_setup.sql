-- LUMEN: Orders & atomic Cash-on-Delivery checkout setup (idempotent & additive only).
-- Review and run this manually in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  postal_code text NOT NULL,
  note text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  subtotal_eur numeric(10, 2) NOT NULL CHECK (subtotal_eur >= 0),
  total_eur numeric(10, 2) NOT NULL CHECK (total_eur >= 0),
  payment_method text NOT NULL DEFAULT 'cod'
    CHECK (payment_method IN ('cod', 'paypal', 'google_pay', 'crypto_usdt')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id),
  product_name text NOT NULL,
  unit_price_eur numeric(10, 2) NOT NULL CHECK (unit_price_eur >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total_eur numeric(10, 2) NOT NULL CHECK (line_total_eur >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Enable Row Level Security and block direct visitor access
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.orders FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.order_items FROM PUBLIC, anon, authenticated;

-- Atomic order creation RPC: locks product rows, verifies stock, reads DB prices,
-- decrements stock, and inserts order + order_items in a single transaction.
CREATE OR REPLACE FUNCTION public.create_order(
  p_customer_name text,
  p_phone text,
  p_email text,
  p_address text,
  p_city text,
  p_postal_code text,
  p_note text DEFAULT NULL,
  p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_total_qty integer := 0;
  v_distinct_count integer := 0;
  v_item record;
  v_product record;
  v_line_total numeric(10, 2);
  v_items_out jsonb := '[]'::jsonb;
  v_attempt integer := 0;
BEGIN
  -- Validate customer fields
  IF length(trim(coalesce(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Customer name is required.' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(coalesce(p_phone, ''))) < 6 THEN
    RAISE EXCEPTION 'Valid phone number is required.' USING ERRCODE = 'P0001';
  END IF;
  IF trim(coalesce(p_email, '')) !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Valid email address is required.' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(coalesce(p_address, ''))) < 4 THEN
    RAISE EXCEPTION 'Delivery address is required.' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(coalesce(p_city, ''))) < 2 THEN
    RAISE EXCEPTION 'City is required.' USING ERRCODE = 'P0001';
  END IF;
  IF length(trim(coalesce(p_postal_code, ''))) < 3 THEN
    RAISE EXCEPTION 'Postal code is required.' USING ERRCODE = 'P0001';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty.' USING ERRCODE = 'P0001';
  END IF;

  -- Merge duplicate product_ids and enforce reasonable item/quantity limits
  CREATE TEMP TABLE tmp_requested_items (
    product_id uuid PRIMARY KEY,
    quantity integer NOT NULL
  ) ON COMMIT DROP;

  INSERT INTO tmp_requested_items (product_id, quantity)
  SELECT
    (elem->>'product_id')::uuid,
    sum((elem->>'quantity')::integer)::integer
  FROM jsonb_array_elements(p_items) AS elem
  GROUP BY (elem->>'product_id')::uuid;

  SELECT count(*), coalesce(sum(quantity), 0)
  INTO v_distinct_count, v_total_qty
  FROM tmp_requested_items;

  IF v_distinct_count = 0 OR v_distinct_count > 25 THEN
    RAISE EXCEPTION 'Orders may contain between 1 and 25 distinct products.' USING ERRCODE = 'P0001';
  END IF;

  IF v_total_qty <= 0 OR v_total_qty > 50 THEN
    RAISE EXCEPTION 'Total item quantity must be between 1 and 50.' USING ERRCODE = 'P0001';
  END IF;

  IF EXISTS (SELECT 1 FROM tmp_requested_items WHERE quantity <= 0 OR quantity > 20) THEN
    RAISE EXCEPTION 'Each product quantity must be between 1 and 20.' USING ERRCODE = 'P0001';
  END IF;

  -- Generate unique short readable order number (e.g. LMN-A1B2C3)
  LOOP
    v_attempt := v_attempt + 1;
    v_order_number := 'LMN-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = v_order_number);
    IF v_attempt >= 10 THEN
      RAISE EXCEPTION 'Could not allocate unique order number.' USING ERRCODE = 'P0001';
    END IF;
  END LOOP;

  -- Create order header first with temporary 0 total; updated after locking/checking items
  INSERT INTO public.orders (
    order_number,
    customer_name,
    phone,
    email,
    address,
    city,
    postal_code,
    note,
    status,
    subtotal_eur,
    total_eur,
    payment_method
  )
  VALUES (
    v_order_number,
    left(trim(p_customer_name), 120),
    left(trim(p_phone), 40),
    left(lower(trim(p_email)), 160),
    left(trim(p_address), 240),
    left(trim(p_city), 100),
    left(trim(p_postal_code), 24),
    NULLIF(left(trim(coalesce(p_note, '')), 500), ''),
    'pending',
    0,
    0,
    'cod'
  )
  RETURNING id INTO v_order_id;

  -- Lock product rows in deterministic order to avoid deadlocks and race conditions
  FOR v_item IN
    SELECT product_id, quantity
    FROM tmp_requested_items
    ORDER BY product_id
  LOOP
    SELECT id, name, price_eur, stock, status
    INTO v_product
    FROM public.products
    WHERE id = v_item.product_id
    FOR UPDATE;

    IF NOT FOUND OR v_product.status <> 'published' THEN
      RAISE EXCEPTION 'Product % is no longer available.', v_item.product_id USING ERRCODE = 'P0002';
    END IF;

    IF v_product.stock < v_item.quantity THEN
      RAISE EXCEPTION 'Insufficient stock for "%" (% available).', v_product.name, v_product.stock USING ERRCODE = 'P0003';
    END IF;

    UPDATE public.products
    SET stock = stock - v_item.quantity
    WHERE id = v_product.id;

    v_line_total := round((v_product.price_eur * v_item.quantity)::numeric, 2);
    v_subtotal := v_subtotal + v_line_total;

    INSERT INTO public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price_eur,
      quantity,
      line_total_eur
    )
    VALUES (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price_eur,
      v_item.quantity,
      v_line_total
    );

    v_items_out := v_items_out || jsonb_build_array(
      jsonb_build_object(
        'product_id', v_product.id,
        'product_name', v_product.name,
        'unit_price_eur', v_product.price_eur,
        'quantity', v_item.quantity,
        'line_total_eur', v_line_total
      )
    );
  END LOOP;

  v_total := v_subtotal;

  UPDATE public.orders
  SET subtotal_eur = v_subtotal,
      total_eur = v_total
  WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_eur', v_subtotal,
    'total_eur', v_total,
    'payment_method', 'cod',
    'items', v_items_out
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order(text, text, text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_order(text, text, text, text, text, text, text, jsonb) TO anon, authenticated;

-- Admin-only query (run manually in the Supabase SQL Editor to inspect latest orders):
-- SELECT
--   o.order_number,
--   o.created_at,
--   o.status,
--   o.customer_name,
--   o.phone,
--   o.email,
--   o.city,
--   o.postal_code,
--   o.total_eur,
--   json_agg(
--     json_build_object(
--       'product', oi.product_name,
--       'qty', oi.quantity,
--       'unit_price_eur', oi.unit_price_eur,
--       'line_total_eur', oi.line_total_eur
--     )
--   ) AS items
-- FROM public.orders o
-- JOIN public.order_items oi ON oi.order_id = o.id
-- GROUP BY o.id
-- ORDER BY o.created_at DESC
-- LIMIT 25;
