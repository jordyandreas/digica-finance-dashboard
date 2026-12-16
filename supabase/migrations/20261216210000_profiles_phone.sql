-- Ensure LMS learner profiles can store phone (used on account profile + admin entitlements).
alter table public.profiles
  add column if not exists phone text;
