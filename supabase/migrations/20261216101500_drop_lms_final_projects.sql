-- Final Project hub removed from product (recorded courses have no mentoring).
-- Safe if tables were never created.

drop policy if exists lms_final_project_resources_select_entitled
  on public.lms_final_project_resources;
drop policy if exists "Admins can manage lms_final_project_resources"
  on public.lms_final_project_resources;
drop policy if exists lms_final_projects_select_published
  on public.lms_final_projects;
drop policy if exists "Admins can manage lms_final_projects"
  on public.lms_final_projects;

drop table if exists public.lms_final_project_resources;
drop table if exists public.lms_final_projects;
