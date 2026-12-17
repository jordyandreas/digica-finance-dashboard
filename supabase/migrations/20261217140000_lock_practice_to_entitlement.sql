-- Practice assignment content only for learners with active entitlement (or admins).

drop policy if exists lms_practice_assignments_select_published
  on public.lms_practice_assignments;
create policy lms_practice_assignments_select_entitled
  on public.lms_practice_assignments
  for select
  to authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.lms_courses c
      where c.id = course_id and c.status = 'published'
    )
    and (
      public.lms_user_has_course_access(course_id)
      or public.is_admin()
    )
  );

drop policy if exists lms_practice_assignment_tasks_select_published
  on public.lms_practice_assignment_tasks;
create policy lms_practice_assignment_tasks_select_entitled
  on public.lms_practice_assignment_tasks
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.lms_practice_assignments a
      join public.lms_courses c on c.id = a.course_id
      where a.id = assignment_id
        and a.is_published = true
        and c.status = 'published'
        and (
          public.lms_user_has_course_access(a.course_id)
          or public.is_admin()
        )
    )
  );

-- Public teaser (title + flags only; no tasks, no guide URL).
create or replace function public.lms_practice_assignment_teaser(p_course_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'title', a.title,
    'setup_guide_title', coalesce(nullif(trim(a.setup_guide_title), ''), 'Set up BigQuery'),
    'has_setup_guide', (nullif(trim(a.setup_guide_url), '') is not null),
    'task_count', (
      select count(*)::integer
      from public.lms_practice_assignment_tasks t
      where t.assignment_id = a.id
    )
  )
  from public.lms_practice_assignments a
  join public.lms_courses c on c.id = a.course_id
  where a.course_id = p_course_id
    and a.is_published = true
    and c.status = 'published'
  limit 1;
$$;

revoke all on function public.lms_practice_assignment_teaser(uuid) from public;
grant execute on function public.lms_practice_assignment_teaser(uuid) to anon, authenticated;

comment on function public.lms_practice_assignment_teaser(uuid) is
  'Safe marketing teaser for practice materials; never returns tasks or setup guide URLs.';
