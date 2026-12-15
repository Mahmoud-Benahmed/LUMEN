-- LUMEN: Update existing Arc Relaxed Blazer record (no duplicates, no deletes).
-- Run manually in the Supabase SQL Editor if you want image_url and compare_at_price_eur
-- updated directly in the database as well.

UPDATE public.products
SET
  image_url = '/images/trend-editorial1.png',
  image_alt = 'Arc Relaxed Blazer — tailored plaid women''s blazer',
  compare_at_price_eur = coalesce(compare_at_price_eur, 198)
WHERE slug = 'arc-relaxed-blazer';
