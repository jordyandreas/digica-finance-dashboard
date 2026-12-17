-- Seed "Check your understanding" quizzes for Data Analyst with SQL (BigQuery).
-- Safe to re-run: clears existing quiz rows for this course, then inserts.

delete from public.lms_lesson_quiz_questions
where lesson_id in (
  select l.id
  from public.lms_lessons l
  join public.lms_modules m on m.id = l.module_id
  join public.lms_courses c on c.id = m.course_id
  where c.slug = 'data-analyst-sql-bigquery'
);

-- ---------------------------------------------------------------------------
-- 1) Introduction to Database & Bigquery
-- ---------------------------------------------------------------------------
insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011'::uuid,
  l.id,
  'In analytics, what is BigQuery best described as?',
  'BigQuery is a cloud data warehouse: it stores large analytical datasets and runs SQL at scale. It is not a spreadsheet tool, a BI dashboard product, or an OLTP app database like Postgres for transactional apps.',
  0
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'introduction-database-bigquery';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc111', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011', 'A cloud data warehouse for large-scale analytics SQL', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc112', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011', 'A spreadsheet editor for small CSV files only', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc113', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011', 'A dashboard tool that replaces SQL entirely', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc114', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb011', 'A transactional database for shopping-cart checkouts', false, 3);

insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb012'::uuid,
  l.id,
  'Why do analysts usually store data in tables inside a database/warehouse instead of only keeping many Excel files?',
  'Tables in a warehouse give structure (rows/columns), consistent querying with SQL, and scale for joining and aggregating large datasets. Spreadsheets are fine for small ad-hoc work, but they are not the main system of record for analytics pipelines.',
  1
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'introduction-database-bigquery';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc121', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb012', 'So we can query, join, and aggregate large structured data reliably with SQL', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc122', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb012', 'Because Excel cannot open any numeric data', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc123', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb012', 'Because databases remove the need to define columns', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc124', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb012', 'Because SQL only works on images and PDFs', false, 3);

-- ---------------------------------------------------------------------------
-- 2) Basic Querying in SQL
-- ---------------------------------------------------------------------------
insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb021'::uuid,
  l.id,
  'Which clause filters rows after you choose columns with SELECT?',
  'WHERE filters which rows are returned. ORDER BY sorts the result; LIMIT/FETCH caps how many rows you get; GROUP BY collapses rows into groups for aggregates.',
  0
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'basic-querying-sql';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc211', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb021', 'WHERE', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc212', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb021', 'ORDER BY', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc213', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb021', 'LIMIT', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc214', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb021', 'GROUP BY', false, 3);

insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb022'::uuid,
  l.id,
  'You need the 10 most recent orders. Which approach is correct?',
  'Sort with ORDER BY on the date/timestamp (usually DESC for newest first), then LIMIT 10. WHERE filters conditions; it does not pick “top N by time” by itself. GROUP BY is for aggregation, not ranking recent rows.',
  1
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'basic-querying-sql';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc221', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb022', 'ORDER BY order_date DESC LIMIT 10', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc222', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb022', 'WHERE order_date = 10', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc223', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb022', 'GROUP BY order_date LIMIT 10', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc224', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb022', 'SELECT TOP_RECENT(10) FROM orders', false, 3);

-- ---------------------------------------------------------------------------
-- 3) Intermediate SQL (Aggregation)
-- ---------------------------------------------------------------------------
insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb031'::uuid,
  l.id,
  'What does GROUP BY do in an aggregation query?',
  'GROUP BY splits rows into groups (e.g. per country or per day) so aggregate functions like COUNT, SUM, AVG compute one result per group. It does not filter rows (WHERE/HAVING) or sort the final output by itself (ORDER BY).',
  0
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'intermediate-sql-aggregation';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc311', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb031', 'It groups rows so aggregates (COUNT, SUM, AVG, …) are calculated per group', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc312', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb031', 'It permanently deletes duplicate rows from the table', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc313', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb031', 'It only sorts rows alphabetically', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc314', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb031', 'It joins two tables on a key', false, 3);

insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb032'::uuid,
  l.id,
  'You already grouped sales by country and want only countries with total revenue above 1,000,000. Which clause filters groups?',
  'WHERE filters rows before aggregation. After GROUP BY, use HAVING to filter groups based on aggregate results (e.g. SUM(revenue) > 1000000). LIMIT only truncates the final row count; ORDER BY sorts.',
  1
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'intermediate-sql-aggregation';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc321', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb032', 'HAVING', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc322', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb032', 'WHERE (after GROUP BY)', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc323', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb032', 'LIMIT', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc324', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb032', 'ORDER BY', false, 3);

-- ---------------------------------------------------------------------------
-- 4) Subquery & CTE
-- ---------------------------------------------------------------------------
insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb041'::uuid,
  l.id,
  'What is the main benefit of a CTE (WITH … AS)?',
  'A CTE names an intermediate result so complex logic is easier to read and reuse in the same query. It does not automatically create a permanent table or replace the need for correct joins/filters.',
  0
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'subquery-and-cte';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc411', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb041', 'It breaks complex SQL into readable named steps in one query', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc412', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb041', 'It always makes every query 10x faster automatically', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc413', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb041', 'It permanently saves a new physical table for all users', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc414', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb041', 'It replaces SELECT and WHERE entirely', false, 3);

insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb042'::uuid,
  l.id,
  'A subquery in the FROM clause is best thought of as…',
  'A subquery in FROM acts like a temporary derived table you can select from. It is still part of one SQL statement—not a separate scheduled job—and it is not the same as a window function.',
  1
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'subquery-and-cte';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc421', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb042', 'A derived table you can query further in the outer SELECT', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc422', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb042', 'A Python script that runs outside BigQuery', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc423', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb042', 'A window function like ROW_NUMBER()', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc424', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb042', 'A chart type in Looker Studio', false, 3);

-- ---------------------------------------------------------------------------
-- 5) Window Functions
-- ---------------------------------------------------------------------------
insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb051'::uuid,
  l.id,
  'How do window functions differ from GROUP BY aggregates?',
  'Window functions compute analytics (rank, running total, etc.) while keeping detail rows. GROUP BY collapses rows into one row per group. Both are useful; they answer different shapes of questions.',
  0
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'window-functions';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc511', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb051', 'Window functions keep row-level detail; GROUP BY collapses rows into groups', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc512', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb051', 'Window functions can only be used in DELETE statements', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc513', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb051', 'GROUP BY keeps every raw row; window functions always delete duplicates', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc514', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb051', 'They are identical; BigQuery treats them the same', false, 3);

insert into public.lms_lesson_quiz_questions (id, lesson_id, prompt, explanation, sort_order)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb052'::uuid,
  l.id,
  'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) is typically used to…',
  'PARTITION BY customer_id restarts numbering per customer; ORDER BY order_date DESC ranks that customer’s orders newest-first. Filtering rn = 1 is a common pattern for “latest order per customer”.',
  1
from public.lms_lessons l
join public.lms_modules m on m.id = l.module_id
join public.lms_courses c on c.id = m.course_id
where c.slug = 'data-analyst-sql-bigquery'
  and l.slug = 'window-functions';

insert into public.lms_lesson_quiz_options (id, question_id, label, is_correct, sort_order) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc521', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb052', 'Rank each customer’s orders (e.g. find the latest order per customer)', true, 0),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc522', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb052', 'Join customers to products on product_id', false, 1),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc523', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb052', 'Create a new BigQuery project', false, 2),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccc524', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbb052', 'Convert all dates to strings permanently', false, 3);

-- Final Project lesson intentionally has no quiz (not part of this seed).
