-- Instructor catalog + per-course assignment + plan benefits ("What's included").
-- Apply on the shared Digica Supabase project (finance-dashboard owns migrations).

-- ---------------------------------------------------------------------------
-- Catalog
-- ---------------------------------------------------------------------------

create table if not exists public.lms_instructors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  role text not null default '',
  company text not null default '',
  image_url text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  show_on_landing boolean not null default true,
  is_landing_lead boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lms_instructors_active_sort_idx
  on public.lms_instructors (is_active, sort_order, name);

create table if not exists public.lms_course_instructors (
  course_id uuid not null references public.lms_courses (id) on delete cascade,
  instructor_id uuid not null references public.lms_instructors (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (course_id, instructor_id)
);

create index if not exists lms_course_instructors_course_sort_idx
  on public.lms_course_instructors (course_id, sort_order);

alter table public.lms_courses
  add column if not exists included_benefits jsonb not null default '[]'::jsonb;

-- ---------------------------------------------------------------------------
-- RLS (public read for published catalog surfaces)
-- ---------------------------------------------------------------------------

alter table public.lms_instructors enable row level security;
alter table public.lms_course_instructors enable row level security;

drop policy if exists lms_instructors_select_active on public.lms_instructors;
create policy lms_instructors_select_active
  on public.lms_instructors
  for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists lms_course_instructors_select_published
  on public.lms_course_instructors;
create policy lms_course_instructors_select_published
  on public.lms_course_instructors
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.lms_courses c
      where c.id = course_id
        and c.status = 'published'
    )
  );

grant select on public.lms_instructors to anon, authenticated;
grant select on public.lms_course_instructors to anon, authenticated;

drop policy if exists "Admins can manage lms_instructors" on public.lms_instructors;
create policy "Admins can manage lms_instructors"
  on public.lms_instructors
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can manage lms_course_instructors"
  on public.lms_course_instructors;
create policy "Admins can manage lms_course_instructors"
  on public.lms_course_instructors
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant insert, update, delete on public.lms_instructors to authenticated;
grant insert, update, delete on public.lms_course_instructors to authenticated;

-- ---------------------------------------------------------------------------
-- Seed instructors (stable ids)
-- ---------------------------------------------------------------------------

insert into public.lms_instructors (
  id, slug, name, role, company, image_url, sort_order, is_active, show_on_landing, is_landing_lead
) values
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1',
    'stephanie',
    'Stephanie',
    'Data Science Lead',
    'JULO | Ex. GOJEK & UNILEVER',
    '/images/instructors/stephanie.jpg',
    0,
    true,
    true,
    true
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
    'darren',
    'Darren',
    'Data Scientist',
    'DANA',
    '/images/instructors/darren-portrait.jpg',
    1,
    true,
    true,
    false
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
    'sherin',
    'Sherin Widya Sari',
    'Senior Data Scientist',
    'Gojek',
    '/images/instructors/sherin-widya-sari.jpg',
    2,
    true,
    true,
    false
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4',
    'katia',
    'Katia Evelyn Husen',
    'Data Scientist (Analytics)',
    'Grab',
    '/images/instructors/katia-evelyn-husen.jpg',
    3,
    true,
    true,
    false
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
    'liliek',
    'Liliek Darmawan',
    'Product Data Specialist',
    'Traveloka',
    '/images/instructors/liliek-darmawan.jpg',
    4,
    true,
    true,
    false
  )
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  role = excluded.role,
  company = excluded.company,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  show_on_landing = excluded.show_on_landing,
  is_landing_lead = excluded.is_landing_lead,
  updated_at = now();

-- ---------------------------------------------------------------------------
-- Seed course ↔ instructor assignments
-- ---------------------------------------------------------------------------

-- Python: Stephanie
insert into public.lms_course_instructors (course_id, instructor_id, sort_order)
values
  ('11111111-1111-4111-8111-111111111001', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 0)
on conflict (course_id, instructor_id) do update set sort_order = excluded.sort_order;

-- SQL BigQuery: Stephanie, Darren
insert into public.lms_course_instructors (course_id, instructor_id, sort_order)
values
  ('11111111-1111-4111-8111-111111111002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 0),
  ('11111111-1111-4111-8111-111111111002', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 1)
on conflict (course_id, instructor_id) do update set sort_order = excluded.sort_order;

-- Data Science: Stephanie, Liliek, Darren, Sherin
insert into public.lms_course_instructors (course_id, instructor_id, sort_order)
values
  ('11111111-1111-4111-8111-111111111003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 0),
  ('11111111-1111-4111-8111-111111111003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 1),
  ('11111111-1111-4111-8111-111111111003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 2),
  ('11111111-1111-4111-8111-111111111003', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 3)
on conflict (course_id, instructor_id) do update set sort_order = excluded.sort_order;

-- ---------------------------------------------------------------------------
-- Default included benefits (plan perks)
-- ---------------------------------------------------------------------------

update public.lms_courses
set included_benefits = '[
  "Lifetime access to this course plan.",
  "Self-paced video lessons — learn anytime.",
  "Full curriculum and materials included."
]'::jsonb
where slug in (
  'data-analyst-python',
  'data-analyst-sql-bigquery',
  'data-science-end-to-end'
)
and (
  included_benefits is null
  or included_benefits = '[]'::jsonb
);
