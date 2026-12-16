-- Self-paced practice assignment (SQL course). Questions only — no datasets / uploads / grading.

create table if not exists public.lms_practice_assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null unique references public.lms_courses (id) on delete cascade,
  title text not null default 'Practice assignment',
  intro text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lms_practice_assignment_tasks (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.lms_practice_assignments (id) on delete cascade,
  title text not null,
  prompt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lms_practice_assignment_tasks_sort_idx
  on public.lms_practice_assignment_tasks (assignment_id, sort_order);

-- Drop legacy dataset/resources table if an earlier draft created it.
-- (DROP POLICY requires the table to exist; DROP TABLE IF EXISTS is enough.)
drop table if exists public.lms_practice_assignment_resources;

alter table public.lms_practice_assignments enable row level security;
alter table public.lms_practice_assignment_tasks enable row level security;

-- Brief + tasks visible on published courses (like course description).
drop policy if exists lms_practice_assignments_select_published
  on public.lms_practice_assignments;
create policy lms_practice_assignments_select_published
  on public.lms_practice_assignments
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.lms_courses c
      where c.id = course_id and c.status = 'published'
    )
  );

drop policy if exists lms_practice_assignment_tasks_select_published
  on public.lms_practice_assignment_tasks;
create policy lms_practice_assignment_tasks_select_published
  on public.lms_practice_assignment_tasks
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.lms_practice_assignments a
      join public.lms_courses c on c.id = a.course_id
      where a.id = assignment_id
        and a.is_published = true
        and c.status = 'published'
    )
  );

grant select on public.lms_practice_assignments to anon, authenticated;
grant select on public.lms_practice_assignment_tasks to anon, authenticated;

drop policy if exists "Admins can manage lms_practice_assignments"
  on public.lms_practice_assignments;
create policy "Admins can manage lms_practice_assignments"
  on public.lms_practice_assignments
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can manage lms_practice_assignment_tasks"
  on public.lms_practice_assignment_tasks;
create policy "Admins can manage lms_practice_assignment_tasks"
  on public.lms_practice_assignment_tasks
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant insert, update, delete on public.lms_practice_assignments to authenticated;
grant insert, update, delete on public.lms_practice_assignment_tasks to authenticated;

-- ---------------------------------------------------------------------------
-- Seed: Data Analyst with SQL (BigQuery) — 6 questions (paste PDF text in admin)
-- ---------------------------------------------------------------------------

insert into public.lms_practice_assignments (
  id, course_id, title, intro, is_published
) values (
  'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
  '11111111-1111-4111-8111-111111111002',
  'SQL practice assignment',
  $pa$Work through six practice questions. This assignment is self-paced and not graded — there is no mentor review or upload.

Stuck on a query? Message Digica on WhatsApp.

Want live feedback on a SQL case study? Join the Mini Bootcamp SQL.$pa$,
  true
)
on conflict (course_id) do update set
  title = excluded.title,
  intro = excluded.intro,
  is_published = excluded.is_published,
  updated_at = now();

insert into public.lms_practice_assignment_tasks (
  id, assignment_id, title, prompt, sort_order
) values
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 1',
    '',
    0
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 2',
    '',
    1
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 3',
    '',
    2
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 4',
    '',
    3
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 5',
    '',
    4
  ),
  (
    'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6',
    'dddddddd-dddd-4ddd-8ddd-ddddddddddd1',
    'Question 6',
    '',
    5
  )
on conflict (id) do update set
  title = excluded.title,
  prompt = excluded.prompt,
  sort_order = excluded.sort_order,
  updated_at = now();
