-- Lesson progress (server) + course completion queue for e-certificates.

create table if not exists public.lms_lesson_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.lms_courses (id) on delete cascade,
  lesson_id uuid not null references public.lms_lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists lms_lesson_completions_user_course_idx
  on public.lms_lesson_completions (user_id, course_id);
create index if not exists lms_lesson_completions_course_idx
  on public.lms_lesson_completions (course_id);

create table if not exists public.lms_course_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.lms_courses (id) on delete cascade,
  completed_at timestamptz not null default now(),
  status text not null default 'pending_certificate'
    check (status in ('pending_certificate', 'issued')),
  issued_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists lms_course_completions_status_idx
  on public.lms_course_completions (status, completed_at desc);
create index if not exists lms_course_completions_course_idx
  on public.lms_course_completions (course_id);

alter table public.lms_lesson_completions enable row level security;
alter table public.lms_course_completions enable row level security;

-- Learners: read/write own lesson completions when entitled.
drop policy if exists lms_lesson_completions_select_own
  on public.lms_lesson_completions;
create policy lms_lesson_completions_select_own
  on public.lms_lesson_completions
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists lms_lesson_completions_insert_own
  on public.lms_lesson_completions;
create policy lms_lesson_completions_insert_own
  on public.lms_lesson_completions
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.lms_user_has_course_access(course_id)
    and public.lms_lesson_course_id(lesson_id) = course_id
  );

-- Learners: read own course completions; admins manage queue.
drop policy if exists lms_course_completions_select_own
  on public.lms_course_completions;
create policy lms_course_completions_select_own
  on public.lms_course_completions
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists lms_course_completions_insert_own
  on public.lms_course_completions;
create policy lms_course_completions_insert_own
  on public.lms_course_completions
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.lms_user_has_course_access(course_id)
    and status = 'pending_certificate'
  );

drop policy if exists "Admins can manage lms_course_completions"
  on public.lms_course_completions;
create policy "Admins can manage lms_course_completions"
  on public.lms_course_completions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert on public.lms_lesson_completions to authenticated;
grant select, insert on public.lms_course_completions to authenticated;
grant update, delete on public.lms_course_completions to authenticated;

-- Atomic mark-complete + optional course completion upsert.
create or replace function public.lms_mark_lesson_completed(
  p_lesson_id uuid,
  p_course_id uuid
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_already boolean := false;
  v_total integer := 0;
  v_done integer := 0;
  v_course_existed boolean := false;
  v_just_completed boolean := false;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if not public.lms_user_has_course_access(p_course_id) then
    raise exception 'No course access';
  end if;

  if public.lms_lesson_course_id(p_lesson_id) is distinct from p_course_id then
    raise exception 'Lesson does not belong to course';
  end if;

  select exists (
    select 1
    from public.lms_lesson_completions c
    where c.user_id = v_uid and c.lesson_id = p_lesson_id
  ) into v_already;

  if not v_already then
    insert into public.lms_lesson_completions (user_id, course_id, lesson_id)
    values (v_uid, p_course_id, p_lesson_id);
  end if;

  select count(*)::integer
  into v_total
  from public.lms_lessons l
  join public.lms_modules m on m.id = l.module_id
  where m.course_id = p_course_id;

  select count(*)::integer
  into v_done
  from public.lms_lesson_completions c
  where c.user_id = v_uid and c.course_id = p_course_id;

  select exists (
    select 1
    from public.lms_course_completions cc
    where cc.user_id = v_uid and cc.course_id = p_course_id
  ) into v_course_existed;

  if v_total > 0 and v_done >= v_total and not v_course_existed then
    insert into public.lms_course_completions (
      user_id, course_id, status, completed_at
    ) values (
      v_uid, p_course_id, 'pending_certificate', now()
    );
    v_just_completed := true;
  end if;

  return jsonb_build_object(
    'lesson_already_completed', v_already,
    'completed_count', v_done,
    'total_lessons', v_total,
    'course_just_completed', v_just_completed,
    'course_already_completed', v_course_existed and not v_just_completed
  );
end;
$$;

grant execute on function public.lms_mark_lesson_completed(uuid, uuid) to authenticated;
