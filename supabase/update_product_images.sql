-- LUMEN: Update product image_url and image_alt only (no inserts or deletes).
-- Run this manually in the Supabase SQL Editor after verifying your product slugs.

-- Women's collection
UPDATE public.products
SET
  image_url = '/images/women/ribbed-knit-midi-dress.jpg',
  image_alt = 'Black ribbed knit midi dress with long sleeves on a clean light studio background'
WHERE slug = 'ribbed-knit-midi-dress';

UPDATE public.products
SET
  image_url = '/images/women/silk-relaxed-blouse.jpg',
  image_alt = 'Ivory silk relaxed button-up blouse on a clean light studio background'
WHERE slug = 'silk-relaxed-blouse';

UPDATE public.products
SET
  image_url = '/images/women/tailored-wool-blazer.jpg',
  image_alt = 'Charcoal single-breasted tailored wool blazer on a clean light studio background'
WHERE slug = 'tailored-wool-blazer';

UPDATE public.products
SET
  image_url = '/images/women/high-rise-wide-jeans.jpg',
  image_alt = 'High-rise wide-leg medium-wash indigo denim jeans on a clean light studio background'
WHERE slug = 'high-rise-wide-jeans';

UPDATE public.products
SET
  image_url = '/images/women/pleated-midi-skirt.jpg',
  image_alt = 'Button-front polka dot midi skirt on a clean light studio background'
WHERE slug = 'button-front-midi-skirt';

UPDATE public.products
SET
  image_url = '/images/women/cashmere-crew-sweater.jpg',
  image_alt = 'Oatmeal cashmere crewneck knit sweater on a clean light studio background'
WHERE slug = 'cashmere-crew-sweater';

UPDATE public.products
SET
  image_url = '/images/women/structured-cotton-top.jpg',
  image_alt = 'Crisp white structured organic cotton top on a clean light studio background'
WHERE slug = 'structured-cotton-top';

UPDATE public.products
SET
  image_url = '/images/women/belted-trench-coat.jpg',
  image_alt = 'Sand beige belted double-breasted trench coat on a clean light studio background'
WHERE slug = 'belted-trench-coat';

-- Men's collection
UPDATE public.products
SET
  image_url = '/images/men/the-form-jacket.jpg',
  image_alt = 'Black minimalist zip-up leather jacket from the LUMEN men collection'
WHERE slug = 'the-form-jacket';

UPDATE public.products
SET
  image_url = '/images/men/everyday-trouser.jpg',
  image_alt = 'Tailored stone chino trousers from the LUMEN men collection'
WHERE slug = 'everyday-trouser';

UPDATE public.products
SET
  image_url = '/images/men/studio-overshirt.jpg',
  image_alt = 'Tan structured overshirt layered over a white tee from the LUMEN men collection'
WHERE slug = 'studio-overshirt';

UPDATE public.products
SET
  image_url = '/images/men/heavyweight-cotton-tee.jpg',
  image_alt = 'White heavyweight organic cotton crewneck t-shirt on a clean light studio background'
WHERE slug = 'heavyweight-cotton-tee';

UPDATE public.products
SET
  image_url = '/images/men/relaxed-crewneck-sweatshirt.jpg',
  image_alt = 'Oatmeal relaxed crewneck sweatshirt on a clean light grey studio background'
WHERE slug = 'relaxed-crewneck-sweatshirt';

UPDATE public.products
SET
  image_url = '/images/men/straight-selvedge-jeans.jpg',
  image_alt = 'Straight-leg medium-wash selvedge denim jeans from the LUMEN men collection'
WHERE slug = 'straight-selvedge-jeans';

UPDATE public.products
SET
  image_url = '/images/men/loopback-cotton-hoodie.jpg',
  image_alt = 'Charcoal loopback cotton pullover hoodie from the LUMEN men collection'
WHERE slug = 'loopback-cotton-hoodie';

UPDATE public.products
SET
  image_url = '/images/men/tailored-wool-suit.jpg',
  image_alt = 'Charcoal pinstripe double-breasted tailored wool suit from the LUMEN men collection'
WHERE slug = 'tailored-wool-suit';
