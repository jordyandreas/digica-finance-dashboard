-- Optional per-lesson check questions (MCQ teaching aid).

create table if not exists public.lms_lesson_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lms_lessons (id) on delete cascade,
  prompt text not null,
  explanation text not null default '',
  sort_order integer not null default 0
);

create index if not exists lms_lesson_quiz_questions_lesson_idx
  on public.lms_lesson_quiz_questions (lesson_id, sort_order);

create table if not exists public.lms_lesson_quiz_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.lms_lesson_quiz_questions (id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists lms_lesson_quiz_options_question_idx
  on public.lms_lesson_quiz_options (question_id, sort_order);

alter table public.lms_lesson_quiz_questions enable row level security;
alter table public.lms_lesson_quiz_options enable row level security;

drop policy if exists lms_lesson_quiz_questions_select_entitled
  on public.lms_lesson_quiz_questions;
create policy lms_lesson_quiz_questions_select_entitled
  on public.lms_lesson_quiz_questions
  for select
  to authenticated
  using (
    public.lms_user_has_course_access(public.lms_lesson_course_id(lesson_id))
    or public.is_admin()
  );

drop policy if exists lms_lesson_quiz_options_select_entitled
  on public.lms_lesson_quiz_options;
create policy lms_lesson_quiz_options_select_entitled
  on public.lms_lesson_quiz_options
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.lms_lesson_quiz_questions q
      where q.id = question_id
        and (
          public.lms_user_has_course_access(public.lms_lesson_course_id(q.lesson_id))
          or public.is_admin()
        )
    )
  );

drop policy if exists "Admins can manage lms_lesson_quiz_questions"
  on public.lms_lesson_quiz_questions;
create policy "Admins can manage lms_lesson_quiz_questions"
  on public.lms_lesson_quiz_questions
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can manage lms_lesson_quiz_options"
  on public.lms_lesson_quiz_options;
create policy "Admins can manage lms_lesson_quiz_options"
  on public.lms_lesson_quiz_options
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.lms_lesson_quiz_questions to authenticated;
grant select on public.lms_lesson_quiz_options to authenticated;
grant insert, update, delete on public.lms_lesson_quiz_questions to authenticated;
grant insert, update, delete on public.lms_lesson_quiz_options to authenticated;
