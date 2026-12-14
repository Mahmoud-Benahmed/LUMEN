-- LUMEN: Update image_url and image_alt for the 12 catalog products.
-- Do not run automatically; no inserts or deletes.

-- Accessories
UPDATE public.products
SET
  image_url = '/images/products/everyday-wool-scarf.png',
  image_alt = 'Folded knit wool scarves in neutral grey and olive tones'
WHERE slug = 'everyday-wool-scarf';

UPDATE public.products
SET
  image_url = '/images/products/form-crossbody-bag.png',
  image_alt = 'Minimalist black leather crossbody bag with zip closure on a clean light background'
WHERE slug = 'form-crossbody-bag';

UPDATE public.products
SET
  image_url = '/images/products/studio-leather-belt.png',
  image_alt = 'Brown full-grain leather belt with a brushed silver buckle'
WHERE slug = 'studio-leather-belt';

UPDATE public.products
SET
  image_url = '/images/products/transit-canvas-cap.png',
  image_alt = 'Minimalist off-white canvas cap on a clean light studio background'
WHERE slug = 'transit-canvas-cap';

-- Men
UPDATE public.products
SET
  image_url = '/images/products/everyday-straight-trouser.png',
  image_alt = 'Male model wearing straight-leg khaki cotton-twill trousers'
WHERE slug = 'everyday-straight-trouser';

UPDATE public.products
SET
  image_url = '/images/products/formline-shell-jacket.png',
  image_alt = 'Male model wearing a black hooded zip-up shell jacket'
WHERE slug = 'formline-shell-jacket';

UPDATE public.products
SET
  image_url = '/images/products/studio-cotton-overshirt.png',
  image_alt = 'Male model wearing a tan structured cotton overshirt over a white t-shirt'
WHERE slug = 'studio-cotton-overshirt';

UPDATE public.products
SET
  image_url = '/images/products/transit-low-sneaker.png',
  image_alt = 'Clean unbranded white leather low-top sneaker on a light neutral surface'
WHERE slug = 'transit-low-sneaker';

-- Women
UPDATE public.products
SET
  image_url = '/images/products/daylight-knit-top.png',
  image_alt = 'Female model wearing an oatmeal ribbed knit top outdoors'
WHERE slug = 'daylight-knit-top';

UPDATE public.products
SET
  image_url = '/images/products/everyday-midi-dress.png',
  image_alt = 'Female model wearing a sleeveless sand-colored ribbed knit midi dress'
WHERE slug = 'everyday-midi-dress';

UPDATE public.products
SET
  image_url = '/images/products/form-wide-leg-pant.png',
  image_alt = 'Female model wearing tailored black wide-leg trousers on a light studio background'
WHERE slug = 'form-wide-leg-pant';

UPDATE public.products
SET
  image_url = '/images/products/arc-relaxed-blazer.png',
  image_alt = 'Female model wearing a tailored charcoal double-breasted blazer and matching trousers'
WHERE name = 'Arc Relaxed Blazer';
