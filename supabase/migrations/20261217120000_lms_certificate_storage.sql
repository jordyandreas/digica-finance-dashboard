-- E-certificate PDF storage on course completions (private bucket).

alter table public.lms_course_completions
  add column if not exists certificate_storage_path text,
  add column if not exists certificate_file_name text;

comment on column public.lms_course_completions.certificate_storage_path is
  'Private Storage path in lms-certificates bucket, e.g. {user_id}/{course_id}/{completion_id}.pdf';
comment on column public.lms_course_completions.certificate_file_name is
  'Original PDF filename shown to learners on download';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lms-certificates',
  'lms-certificates',
  false,
  10485760,
  array['application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload lms certificates" on storage.objects;
create policy "Admins upload lms certificates"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'lms-certificates' and public.is_admin());

drop policy if exists "Admins update lms certificates" on storage.objects;
create policy "Admins update lms certificates"
on storage.objects
for update
to authenticated
using (bucket_id = 'lms-certificates' and public.is_admin())
with check (bucket_id = 'lms-certificates' and public.is_admin());

drop policy if exists "Admins delete lms certificates" on storage.objects;
create policy "Admins delete lms certificates"
on storage.objects
for delete
to authenticated
using (bucket_id = 'lms-certificates' and public.is_admin());

drop policy if exists "Admins read lms certificates" on storage.objects;
create policy "Admins read lms certificates"
on storage.objects
for select
to authenticated
using (bucket_id = 'lms-certificates' and public.is_admin());

-- Learners can read (and thus create signed URLs for) their own certificate PDFs.
drop policy if exists "Learners read own lms certificates" on storage.objects;
create policy "Learners read own lms certificates"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'lms-certificates'
  and (storage.foldername(name))[1] = auth.uid()::text
);
