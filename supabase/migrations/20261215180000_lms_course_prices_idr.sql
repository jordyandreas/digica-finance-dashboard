-- Convert seeded LMS course price labels from USD-style ($) to IDR (Rp).
-- Safe to re-run: only updates rows that still use a $-prefixed price_label.
-- Shared Supabase project with digica-academy-lms.

update public.lms_courses
set
  price_label = 'Rp 499.000',
  compare_at_price_label = 'Rp 799.000',
  price_idr = 499000,
  updated_at = now()
where slug = 'data-analyst-python'
  and price_label like '$%';

update public.lms_courses
set
  price_label = 'Rp 499.000',
  compare_at_price_label = 'Rp 699.000',
  price_idr = 499000,
  updated_at = now()
where slug = 'data-analyst-sql-bigquery'
  and price_label like '$%';

update public.lms_courses
set
  price_label = 'Rp 1.999.000',
  compare_at_price_label = 'Rp 2.499.000',
  price_idr = 1999000,
  updated_at = now()
where slug = 'data-science-end-to-end'
  and price_label like '$%';
