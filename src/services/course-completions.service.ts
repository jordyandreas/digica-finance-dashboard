import { supabase } from "@/lib/supabase";
import type { PostgrestError } from "@supabase/supabase-js";
import type { CertificateStatus } from "@/constants/certificate-status";
import {
  buildPaginationMeta,
  type PaginatedResponse,
  type PaginationParams,
} from "@/types/pagination";

export type { CertificateStatus };

export interface LmsCourseCompletion {
  id: string;
  user_id: string;
  course_id: string;
  completed_at: string;
  status: CertificateStatus;
  issued_at: string | null;
  notes: string | null;
  certificate_storage_path: string | null;
  certificate_file_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface LmsCourseCompletionListItem extends LmsCourseCompletion {
  course_title: string | null;
  course_slug: string | null;
  user_full_name: string | null;
  user_email: string | null;
  user_phone: string | null;
}

export interface CourseCompletionsPaginatedParams extends PaginationParams {
  courseId?: string | "all";
  status?: CertificateStatus | "all";
  search?: string;
}

export async function getCourseCompletionsPaginated({
  page = 1,
  limit = 10,
  courseId = "all",
  status = "pending_certificate",
  search = "",
}: CourseCompletionsPaginatedParams = {}): Promise<{
  data: PaginatedResponse<LmsCourseCompletionListItem> | null;
  error: PostgrestError | null;
}> {
  const from = (page - 1) * limit;
  const to = from + limit;

  let query = supabase
    .from("lms_course_completions")
    .select("*, lms_courses(title, slug)")
    .order("completed_at", { ascending: false });

  if (courseId !== "all") {
    query = query.eq("course_id", courseId);
  }
  if (status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return { data: null, error };
  }

  const rows = (data ?? []) as Array<
    LmsCourseCompletion & {
      lms_courses: { title: string; slug: string } | null;
    }
  >;

  const userIds = [...new Set(rows.map((row) => row.user_id))];
  const names = new Map<string, string | null>();
  const emails = new Map<string, string | null>();
  const phones = new Map<string, string | null>();

  if (userIds.length) {
    try {
      const response = await fetch("/api/admin/users/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: userIds }),
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          data?: Array<{
            id: string;
            email: string | null;
            full_name: string | null;
            phone?: string | null;
          }>;
        };
        for (const user of payload.data ?? []) {
          names.set(user.id, user.full_name);
          emails.set(user.id, user.email);
          phones.set(user.id, user.phone?.trim() || null);
        }
      }
    } catch {
      // Enrichment is best-effort; table still works with user ids.
    }
  }

  const searchLower = search.trim().toLowerCase();
  const mapped: LmsCourseCompletionListItem[] = rows.map((row) => {
    const { lms_courses, ...rest } = row;
    return {
      ...rest,
      course_title: lms_courses?.title ?? null,
      course_slug: lms_courses?.slug ?? null,
      user_full_name: names.get(row.user_id) ?? null,
      user_email: emails.get(row.user_id) ?? null,
      user_phone: phones.get(row.user_id) ?? null,
    };
  });

  const filtered = searchLower
    ? mapped.filter((row) => {
        const haystack = [
          row.user_full_name,
          row.user_email,
          row.user_phone,
          row.course_title,
          row.course_slug,
          row.notes,
          row.user_id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(searchLower);
      })
    : mapped;

  const pageRows = filtered.slice(from, to);

  return {
    data: {
      data: pageRows,
      pagination: buildPaginationMeta(filtered.length, page, limit),
    },
    error: null,
  };
}

export async function getPendingCertificateCount(): Promise<{
  data: number;
  error: PostgrestError | null;
}> {
  const { count, error } = await supabase
    .from("lms_course_completions")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending_certificate");

  if (error) return { data: 0, error };
  return { data: count ?? 0, error: null };
}

export interface MarkCourseCompletionIssuedParams {
  id: string;
  notes?: string | null;
  certificateStoragePath: string;
  certificateFileName: string;
}

export async function markCourseCompletionIssued({
  id,
  notes,
  certificateStoragePath,
  certificateFileName,
}: MarkCourseCompletionIssuedParams): Promise<{
  data: LmsCourseCompletion | null;
  error: PostgrestError | Error | null;
}> {
  const path = certificateStoragePath.trim();
  const fileName = certificateFileName.trim();
  if (!path || !fileName) {
    return {
      data: null,
      error: new Error("Certificate PDF is required before issuing."),
    };
  }

  const { data, error } = await supabase
    .from("lms_course_completions")
    .update({
      status: "issued",
      issued_at: new Date().toISOString(),
      notes: notes?.trim() || null,
      certificate_storage_path: path,
      certificate_file_name: fileName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) return { data: null, error };
  return { data: data as LmsCourseCompletion, error: null };
}

export async function replaceCourseCompletionCertificate({
  id,
  certificateStoragePath,
  certificateFileName,
  notes,
}: MarkCourseCompletionIssuedParams): Promise<{
  data: LmsCourseCompletion | null;
  error: PostgrestError | Error | null;
}> {
  const path = certificateStoragePath.trim();
  const fileName = certificateFileName.trim();
  if (!path || !fileName) {
    return {
      data: null,
      error: new Error("Certificate PDF is required."),
    };
  }

  const payload: Record<string, string | null> = {
    certificate_storage_path: path,
    certificate_file_name: fileName,
    updated_at: new Date().toISOString(),
  };
  if (notes !== undefined) {
    payload.notes = notes?.trim() || null;
  }

  const { data, error } = await supabase
    .from("lms_course_completions")
    .update(payload)
    .eq("id", id)
    .eq("status", "issued")
    .select("*")
    .single();

  if (error) return { data: null, error };
  return { data: data as LmsCourseCompletion, error: null };
}
