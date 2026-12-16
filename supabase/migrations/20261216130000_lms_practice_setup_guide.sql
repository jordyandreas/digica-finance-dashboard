-- BigQuery (or similar) setup guide for recorded courses + practice reminder.

alter table public.lms_practice_assignments
  add column if not exists setup_guide_title text not null default 'Set up BigQuery',
  add column if not exists setup_guide_url text not null default '';

-- Seed URL for SQL course — static PDF in LMS public/guides.
update public.lms_practice_assignments
set
  setup_guide_title = 'Set up BigQuery',
  setup_guide_url = '/guides/bigquery-setup.pdf',
  updated_at = now()
where course_id = '11111111-1111-4111-8111-111111111002';
