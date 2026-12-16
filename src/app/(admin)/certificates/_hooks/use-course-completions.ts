"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DEFAULT_PAGE_SIZE } from "@/components/molecules/data-table/data-table-pagination-control";
import {
  getCourseCompletionsPaginated,
  getPendingCertificateCount,
  type CourseCompletionsPaginatedParams,
} from "@/services/course-completions.service";

export const courseCompletionsQueryKey = ["course-completions"] as const;

export const courseCompletionsPaginatedQueryKey = (
  page: number,
  limit: number,
  courseId: string,
  status: CourseCompletionsPaginatedParams["status"],
  search: string,
) =>
  [
    "course-completions",
    "paginated",
    page,
    limit,
    courseId,
    status ?? "all",
    search,
  ] as const;

export function useCourseCompletionsPaginated(
  page = 1,
  limit = DEFAULT_PAGE_SIZE,
  courseId = "all",
  status: CourseCompletionsPaginatedParams["status"] = "pending_certificate",
  search = "",
) {
  return useQuery({
    queryKey: courseCompletionsPaginatedQueryKey(
      page,
      limit,
      courseId,
      status,
      search,
    ),
    queryFn: async () => {
      const { data, error } = await getCourseCompletionsPaginated({
        page,
        limit,
        courseId,
        status,
        search,
      });
      if (error) {
        throw error;
      }
      return data!;
    },
    placeholderData: keepPreviousData,
  });
}

export function usePendingCertificateCount() {
  return useQuery({
    queryKey: [...courseCompletionsQueryKey, "pending-count"] as const,
    queryFn: async () => {
      const { data, error } = await getPendingCertificateCount();
      if (error) throw error;
      return data;
    },
    refetchInterval: 60_000,
  });
}
