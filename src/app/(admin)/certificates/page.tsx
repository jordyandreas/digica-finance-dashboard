"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PAGE_SIZE } from "@/components/molecules/data-table/data-table-pagination-control";
import {
  CERTIFICATE_COURSE_ALL,
  type CertificateStatus,
} from "@/constants/certificate-status";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCourseOptions } from "../courses/_hooks/use-courses";
import { CertificatesContent } from "./_components/certificates-content";
import { useCourseCompletionsPaginated } from "./_hooks/use-course-completions";

export default function CertificatesPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(
    "pending_certificate",
  );
  const [courseFilter, setCourseFilter] = useState<string>(
    CERTIFICATE_COURSE_ALL,
  );
  const debouncedSearch = useDebouncedValue(search);
  const statusParam =
    statusFilter === "all"
      ? "all"
      : (statusFilter as CertificateStatus);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, courseFilter]);

  const { data: courses = [] } = useCourseOptions();
  const {
    data: completionsResult,
    error,
    isPending,
    isFetching,
  } = useCourseCompletionsPaginated(
    page,
    limit,
    courseFilter,
    statusParam,
    debouncedSearch,
  );

  return (
    <CertificatesContent
      completions={completionsResult?.data ?? []}
      courses={courses}
      pagination={completionsResult?.pagination}
      page={page}
      limit={limit}
      search={search}
      statusFilter={statusFilter}
      courseFilter={courseFilter}
      onSearchChange={setSearch}
      onStatusFilterChange={setStatusFilter}
      onCourseFilterChange={setCourseFilter}
      onPageChange={setPage}
      onLimitChange={(nextLimit) => {
        setLimit(nextLimit);
        setPage(1);
      }}
      error={error}
      isPending={isPending}
      isFetching={isFetching}
    />
  );
}
