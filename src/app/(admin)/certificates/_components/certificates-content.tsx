"use client";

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
import { useCertificatesActions } from "../_hooks/use-certificates-actions";
import { CourseCompletionsTable } from "../_table";
import { IssueCertificateModal } from "./issue-certificate-modal";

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
  const actions = useCertificatesActions();
  const showSkeleton = isPending && completions.length === 0;
  const total = pagination?.total ?? completions.length;

  const courseFilterOptions = [
    { label: "All courses", value: CERTIFICATE_COURSE_ALL },
    ...courses.map((course) => ({ label: course.title, value: course.id })),
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Certificates</h1>
        <p className="text-muted-foreground">
          Learners who finished every lesson. Upload the e-certificate PDF when
          issuing (within 5–7 business days). Learners download from My
          Certificates in the LMS.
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
                onIssue={actions.openIssueModal}
                onReplace={actions.openReplaceModal}
                onDownload={actions.handleDownloadPdf}
                pendingId={actions.pendingId}
                downloadingId={actions.downloadingId}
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

      <IssueCertificateModal
        open={Boolean(actions.issueTarget)}
        mode={actions.issueMode}
        item={actions.issueTarget}
        isPending={actions.isIssuePending}
        onOpenChange={(open) => {
          if (!open) actions.closeIssueModal();
        }}
        onConfirm={actions.handleConfirmIssue}
      />
    </div>
  );
}
