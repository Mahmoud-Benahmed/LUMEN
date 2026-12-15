-- LUMEN: Add ONE new Men's product (Noir Utility Bomber) with TrendM1.png as main image.
-- Idempotent (ON CONFLICT DO NOTHING) — safe to run multiple times without creating duplicates.

INSERT INTO public.products (
  id,
  category_id,
  slug,
  name,
  description,
  price_eur,
  compare_at_price_eur,
  stock,
  image_url,
  image_alt,
  is_new,
  status
)
SELECT
  'c4f8a1e2-6b3d-4c9a-9e12-7a8b3d4e5f10'::uuid,
  c.id,
  'noir-utility-bomber',
  'Noir Utility Bomber',
  'A clean black zip-up bomber jacket with ribbed trim and a sleeve utility pocket.',
  138,
  NULL,
  18,
  '/images/men/TrendM1.png',
  'Noir Utility Bomber — black zip-up bomber jacket worn by male model',
  true,
  'published'
FROM public.categories c
WHERE c.slug = 'men'
ON CONFLICT (slug) DO NOTHING;
