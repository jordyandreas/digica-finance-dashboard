import { supabase } from "@/lib/supabase";
import type { PostgrestError } from "@supabase/supabase-js";

export type LmsInstructor = {
  id: string;
  slug: string;
  name: string;
  role: string;
  company: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  show_on_landing: boolean;
  is_landing_lead: boolean;
  created_at: string;
  updated_at: string;
};

export type UpsertInstructorInput = {
  slug: string;
  name: string;
  role: string;
  company: string;
  image_url: string;
  sort_order?: number;
  is_active?: boolean;
  show_on_landing?: boolean;
  is_landing_lead?: boolean;
};

function makeError(message: string, code: string): PostgrestError {
  return {
    message,
    details: "",
    hint: "",
    code,
    name: "PostgrestError",
  } as PostgrestError;
}

export async function listInstructors(options?: {
  activeOnly?: boolean;
}): Promise<{
  data: LmsInstructor[] | null;
  error: PostgrestError | null;
}> {
  let query = supabase
    .from("lms_instructors")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (options?.activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  return { data: (data as LmsInstructor[] | null) ?? null, error };
}

export async function getInstructorById(id: string): Promise<{
  data: LmsInstructor | null;
  error: PostgrestError | null;
}> {
  const { data, error } = await supabase
    .from("lms_instructors")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return { data: (data as LmsInstructor | null) ?? null, error };
}

export async function createInstructor(input: UpsertInstructorInput): Promise<{
  data: LmsInstructor | null;
  error: PostgrestError | null;
}> {
  const { data, error } = await supabase
    .from("lms_instructors")
    .insert({
      slug: input.slug.trim(),
      name: input.name.trim(),
      role: input.role.trim(),
      company: input.company.trim(),
      image_url: input.image_url.trim(),
      sort_order: input.sort_order ?? 0,
      is_active: input.is_active ?? true,
      show_on_landing: input.show_on_landing ?? true,
      is_landing_lead: input.is_landing_lead ?? false,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  return { data: (data as LmsInstructor | null) ?? null, error };
}

export async function updateInstructor(
  id: string,
  input: Partial<UpsertInstructorInput>,
): Promise<{
  data: LmsInstructor | null;
  error: PostgrestError | null;
}> {
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.slug !== undefined) payload.slug = input.slug.trim();
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.role !== undefined) payload.role = input.role.trim();
  if (input.company !== undefined) payload.company = input.company.trim();
  if (input.image_url !== undefined) payload.image_url = input.image_url.trim();
  if (input.sort_order !== undefined) payload.sort_order = input.sort_order;
  if (input.is_active !== undefined) payload.is_active = input.is_active;
  if (input.show_on_landing !== undefined) {
    payload.show_on_landing = input.show_on_landing;
  }
  if (input.is_landing_lead !== undefined) {
    payload.is_landing_lead = input.is_landing_lead;
  }

  const { data, error } = await supabase
    .from("lms_instructors")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  return { data: (data as LmsInstructor | null) ?? null, error };
}

export async function deleteInstructor(id: string): Promise<{
  error: PostgrestError | null;
}> {
  const { count, error: countError } = await supabase
    .from("lms_course_instructors")
    .select("course_id", { count: "exact", head: true })
    .eq("instructor_id", id);

  if (countError) return { error: countError };
  if ((count ?? 0) > 0) {
    return {
      error: makeError(
        "This instructor is assigned to one or more courses. Remove those assignments first.",
        "INSTRUCTOR_IN_USE",
      ),
    };
  }

  const { error } = await supabase.from("lms_instructors").delete().eq("id", id);
  return { error };
}

export async function getCourseInstructorIds(courseId: string): Promise<{
  data: string[] | null;
  error: PostgrestError | null;
}> {
  const { data, error } = await supabase
    .from("lms_course_instructors")
    .select("instructor_id, sort_order")
    .eq("course_id", courseId)
    .order("sort_order", { ascending: true });

  if (error) return { data: null, error };

  return {
    data: (data ?? []).map(
      (row) => (row as { instructor_id: string }).instructor_id,
    ),
    error: null,
  };
}

export async function replaceCourseInstructors(
  courseId: string,
  instructorIds: string[],
): Promise<{ error: PostgrestError | null }> {
  const { error: deleteError } = await supabase
    .from("lms_course_instructors")
    .delete()
    .eq("course_id", courseId);

  if (deleteError) return { error: deleteError };

  if (instructorIds.length === 0) return { error: null };

  const rows = instructorIds.map((instructorId, index) => ({
    course_id: courseId,
    instructor_id: instructorId,
    sort_order: index,
  }));

  const { error } = await supabase.from("lms_course_instructors").insert(rows);
  return { error };
}
