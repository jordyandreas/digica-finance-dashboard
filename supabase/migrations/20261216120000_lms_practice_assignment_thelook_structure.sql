-- Structure practice assignments for TheLook-style case studies.
-- Brief fields on assignment; Context / Question / Why / Hint on each task.

alter table public.lms_practice_assignments
  add column if not exists background text not null default '',
  add column if not exists mission text not null default '',
  add column if not exists tables_note text not null default '',
  add column if not exists deliverables text not null default '';

-- Rubric omitted on purpose (avoids implying mentor grading on this course).
alter table public.lms_practice_assignments
  drop column if exists self_check_rubric;

-- Keep intro for backward compatibility; prefer structured brief fields going forward.
alter table public.lms_practice_assignment_tasks
  add column if not exists difficulty text not null default 'intermediate',
  add column if not exists context text not null default '',
  add column if not exists question text not null default '',
  add column if not exists why_it_matters text not null default '',
  add column if not exists hint text not null default '';

alter table public.lms_practice_assignment_tasks
  drop constraint if exists lms_practice_assignment_tasks_difficulty_check;

alter table public.lms_practice_assignment_tasks
  add constraint lms_practice_assignment_tasks_difficulty_check
  check (difficulty in ('intermediate', 'advanced'));

-- Migrate legacy prompt → question when question is empty.
update public.lms_practice_assignment_tasks
set question = prompt
where coalesce(trim(question), '') = ''
  and coalesce(trim(prompt), '') <> '';

-- ---------------------------------------------------------------------------
-- Seed / upsert: TheLook Reboot (SQL course)
-- ---------------------------------------------------------------------------

insert into public.lms_practice_assignments (
  id,
  course_id,
  title,
  intro,
  background,
  mission,
  tables_note,
  deliverables,
  is_published
) values (
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  '11111111-1111-4111-8111-111111111002',
  'TheLook Reboot',
  'Self-paced SQL case study — not graded. No mentor review or upload on this course.',
  $bg$TheLook is an online fashion brand. Growth has slowed, returns ticked up, and leadership wants a crisp plan for Q4: which categories to push, who to re-engage, and where operations leak money. You’re the data analyst asked to turn raw data into decisions.$bg$,
  $ms$Use SQL to answer six story-driven questions. Each answer should include a query and a one-paragraph insight.$ms$,
  'users, orders, order_items, products, inventory_items.',
  $dv$• 6 SQL queries (one per story) in a slide deck (PPT); each slide includes a one-paragraph insight (what you see, not just numbers).
• Optional: Visuals are a plus (bar/line chart or tables pasted from BigQuery results).
• Name your file: TheLook_Case_[YourName].pptx.$dv$,
  true
)
on conflict (course_id) do update set
  title = excluded.title,
  intro = excluded.intro,
  background = excluded.background,
  mission = excluded.mission,
  tables_note = excluded.tables_note,
  deliverables = excluded.deliverables,
  is_published = excluded.is_published,
  updated_at = now();

insert into public.lms_practice_assignment_tasks (
  id,
  assignment_id,
  title,
  prompt,
  difficulty,
  context,
  question,
  why_it_matters,
  hint,
  sort_order
) values
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'The Monthly Pulse of TheLook',
  '',
  'intermediate',
  'The CEO believes revenue is “spiky” and wants to know which months deliver consistent performance vs. underperform.',
  $q1$Build a monthly sales heartbeat from 2019–present. For each month, report:
• month (YYYY-MM)
• unique_buyers (distinct users who purchased)
• orders (count)
• sales (sum of order_items.sale_price)
• aov (average order value: sales / orders)$q1$,
  'This identifies seasonality and whether growth is buyer-led or order-frequency-led.',
  $h1$You’ll need to extract the year and month from created_at.
In BigQuery, you can use:
FORMAT_DATE('%Y-%m', DATE(created_at)) AS month
This converts the created_at timestamp into a YYYY-MM string (for example, 2022-07).$h1$,
  0
),
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'Bet the winners, fix the laggards',
  '',
  'intermediate',
  'Merchandising suspects a few categories carry the business while others drag margins.',
  $q2$For calendar year 2024, rank product categories by performance:
• category
• sales (sum of sale_price)
• orders (count of order lines)
• avg_price (avg retail_price)
Return top 5 categories by sales.$q2$,
  'Guides promo dollars and homepage real estate.',
  $h2$Join order_items to products to access category.
In BigQuery, for filtering year from date column, you can use:
EXTRACT(YEAR FROM created_at) = 2024$h2$,
  1
),
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'Premium or overpriced?',
  '',
  'intermediate',
  'Category managers argue some products are priced above their market. You’ll test it with peer benchmarks.',
  $q3$For each product, compare its retail_price to its category’s average price:
• product_id, name, category, retail_price
• avg_category_price
• is_above_avg (1 if retail_price > category average else 0)
Return the top 20 products with the largest positive delta (retail_price - avg_category_price).$q3$,
  'Flags SKUs that may need storytelling (justify premium) or reprice tests.',
  'Use a window AVG(retail_price) OVER (PARTITION BY category) and a CASE.',
  2
),
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'First-time vs Repeat — who brings the money?',
  '',
  'advanced',
  'The product team wants to understand how much revenue comes from first purchases versus repeat purchases, and how the average order value (AOV) differs between them.',
  $q4$Classify each order as a customer’s first or repeat order, then report:
• total orders
• total sales
• AOV (average order value)

Expected output:
• order_type (First or Repeat)
• orders
• sales
• aov$q4$,
  'If repeats have much higher AOV, invest in retention; if first orders dominate revenue, invest in acquisition and onboarding.',
  $h4$Use a window function to detect the first order for each user:
ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at).$h4$,
  3
),
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'Refunds/Returns — a leak in the bucket?',
  '',
  'advanced',
  'The operations team suspects returned orders are eating away at net revenue, but doesn’t know the scale or which categories are hit hardest.',
  $q5$Find the total returned sales value and returned rate per category.
• category
• returned_count (number of returned orders)
• returned_amount (sum of returned sale_price)
• returned_rate (% of returned sales / total sales in that category)$q5$,
  'Pinpoints where product quality or customer expectations are causing losses.',
  'Use the orders.status = ''Returned'' joined with order_items + products.',
  4
),
(
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6',
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  'How healthy is our customer base by market?',
  '',
  'advanced',
  'Marketing wants to re-activate customers, but doesn’t know who counts as active vs. dormant. They also want to see this broken down by country, so they can decide where to focus retention campaigns.',
  $q6$1. For each user, find their last purchase date.
2. Classify them into buckets:
• active = purchased in last 30 days
• warm = purchased 31–90 days ago
• churned = no purchases in last 90 days
3. Aggregate the results by country and status bucket:
• country
• status_bucket
• user_count
• % of users within that country$q6$,
  'This gives a market-level retention dashboard. For example, if 70% of US customers are “churned” but only 30% in Germany, the retention strategy needs to be country-specific.',
  $h6$• Use MAX(created_at) from orders for last purchase date.
• Use CASE to classify users into buckets.
• Aggregate by country and status_bucket.
• To calculate percentages, use user_count / SUM(user_count) OVER (PARTITION BY country).$h6$,
  5
)
on conflict (id) do update set
  title = excluded.title,
  prompt = excluded.prompt,
  difficulty = excluded.difficulty,
  context = excluded.context,
  question = excluded.question,
  why_it_matters = excluded.why_it_matters,
  hint = excluded.hint,
  sort_order = excluded.sort_order,
  updated_at = now();
