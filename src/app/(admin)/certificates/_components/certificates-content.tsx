"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import {
  DataTableFilters,
  DataTablePaginationControl,
  DataTableSkeleton,
} from "@/components/molecules/data-table";
import {
  CERTIFICATE_COURSE_ALL,
  CERTIFICATE_STATUS_FILTER_OPTIONS,
} from "@/constants/certificate-status";
import type { LmsCourse } from "@/services/courses.service";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { type PaginationMeta } from "@/types/pagination";
import { getMutationErrorMessage } from "../../courses/_hooks/use-courses-actions";
import { useCourseCompletionMutations } from "../_hooks/use-course-completion-mutations";
import { CourseCompletionsTable } from "../_table";

interface CertificatesContentProps {
  completions: LmsCourseCompletionListItem[];
  courses: Array<Pick<LmsCourse, "id" | "title" | "status">>;
  pagination?: PaginationMeta;
  page: number;
  limit: number;
  search: string;
  statusFilter: string;
  courseFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onCourseFilterChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  error?: Error | null;
  isPending?: boolean;
  isFetching?: boolean;
}

export function CertificatesContent({
  completions,
  courses,
  pagination,
  page,
  limit,
  search,
  statusFilter,
  courseFilter,
  onSearchChange,
  onStatusFilterChange,
  onCourseFilterChange,
  onPageChange,
  onLimitChange,
  error,
  isPending = false,
  isFetching = false,
}: CertificatesContentProps) {
  const { markIssuedMutation } = useCourseCompletionMutations();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const showSkeleton = isPending && completions.length === 0;
  const total = pagination?.total ?? completions.length;

  const handleMarkIssued = async (item: LmsCourseCompletionListItem) => {
    setPendingId(item.id);
    try {
      await markIssuedMutation.mutateAsync({ id: item.id });
      toast.success("Marked as issued");
    } catch (markError) {
      console.error("Error marking certificate issued:", markError);
      toast.error(
        getMutationErrorMessage(markError, "Failed to mark as issued."),
      );
    } finally {
      setPendingId(null);
    }
  };

  const courseFilterOptions = [
    { label: "All courses", value: CERTIFICATE_COURSE_ALL },
    ...courses.map((course) => ({ label: course.title, value: course.id })),
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">
          Learners who finished every lesson. Issue e-certificates within 5–7
          business days, then mark issued here.
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Showing {total} completion{total === 1 ? "" : "s"}
        </p>
      </div>

      <div className="space-y-3">
        <DataTableFilters
          search={search}
          onSearchChange={onSearchChange}
          searchPlaceholder="Search learner or course"
          status={statusFilter}
          onStatusChange={onStatusFilterChange}
          statusOptions={[...CERTIFICATE_STATUS_FILTER_OPTIONS]}
          statusPlaceholder="Status"
          secondaryFilter={courseFilter}
          onSecondaryFilterChange={onCourseFilterChange}
          secondaryFilterOptions={courseFilterOptions}
          secondaryFilterPlaceholder="Course"
          secondaryFilterAllValue={CERTIFICATE_COURSE_ALL}
        />

        <Card
          className={
            isFetching && !showSkeleton
              ? "opacity-60 transition-opacity"
              : undefined
          }
        >
          {error ? (
            <div className="border-destructive/50 bg-destructive/10 px-4 py-6 text-sm">
              <p className="font-medium text-destructive">
                Error loading completions
              </p>
              <p className="mt-1 text-muted-foreground">
                {error instanceof Error ? error.message : "Unknown error"}
              </p>
            </div>
          ) : showSkeleton ? (
            <DataTableSkeleton rows={limit} columns={6} />
          ) : (
            <>
              <CourseCompletionsTable
                data={completions}
                onMarkIssued={handleMarkIssued}
                pendingId={pendingId}
              />
              <DataTablePaginationControl
                currentPage={pagination?.page ?? page}
                totalPages={pagination?.total_page ?? 1}
                onPageChange={onPageChange}
                pageSize={limit}
                onPageSizeChange={onLimitChange}
              />
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
