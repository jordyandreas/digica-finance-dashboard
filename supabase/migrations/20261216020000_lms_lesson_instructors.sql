-- Per-lesson instructor assignment (sub-bab can differ within a module).

alter table public.lms_lessons
  add column if not exists instructor_id uuid
    references public.lms_instructors (id) on delete set null;

create index if not exists lms_lessons_instructor_id_idx
  on public.lms_lessons (instructor_id)
  where instructor_id is not null;

-- ---------------------------------------------------------------------------
-- Seed lesson instructors (SQL + Data Science + Python)
-- Instructor ids from 20261216010000_lms_instructors_and_benefits.sql
--   Stephanie aaaa…aaa1 | Darren aaaa…aaa2 | Sherin aaaa…aaa3
--   Katia aaaa…aaa4 | Liliek aaaa…aaa5
-- ---------------------------------------------------------------------------

-- Python for Data Analysis — Stephanie
update public.lms_lessons
set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id in (
  '33333333-3333-4333-8333-333333333001',
  '33333333-3333-4333-8333-333333333002',
  '33333333-3333-4333-8333-333333333003',
  '33333333-3333-4333-8333-333333333004',
  '33333333-3333-4333-8333-333333333005',
  '33333333-3333-4333-8333-333333333006'
);

-- SQL Bootcamp — Module 1: Stephanie then Darren, then rotate
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333011'; -- Introduction to Database & Bigquery
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333012'; -- Basic Querying in SQL
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333013';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333014';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333015';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333016';

-- Data Science Bootcamp — rotate Stephanie / Liliek / Darren / Sherin
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333021';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5'
where id = '33333333-3333-4333-8333-333333333022';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333023';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
where id = '33333333-3333-4333-8333-333333333024';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333025';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5'
where id = '33333333-3333-4333-8333-333333333026';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333027';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
where id = '33333333-3333-4333-8333-333333333028';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333029';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5'
where id = '33333333-3333-4333-8333-333333333030';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333031';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
where id = '33333333-3333-4333-8333-333333333032';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333033';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5'
where id = '33333333-3333-4333-8333-333333333034';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'
where id = '33333333-3333-4333-8333-333333333035';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'
where id = '33333333-3333-4333-8333-333333333036';
update public.lms_lessons set instructor_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'
where id = '33333333-3333-4333-8333-333333333037';
