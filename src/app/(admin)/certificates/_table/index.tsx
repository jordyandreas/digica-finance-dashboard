"use client";

import { DataTable } from "@/components/molecules/data-table";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { courseCompletionsColumns } from "./columns";

interface CourseCompletionsTableProps {
  data: LmsCourseCompletionListItem[];
  onIssue: (item: LmsCourseCompletionListItem) => void;
  onReplace: (item: LmsCourseCompletionListItem) => void;
  onDownload: (item: LmsCourseCompletionListItem) => void;
  pendingId?: string | null;
  downloadingId?: string | null;
}

export function CourseCompletionsTable({
  data,
  onIssue,
  onReplace,
  onDownload,
  pendingId,
  downloadingId,
}: CourseCompletionsTableProps) {
  const columns = courseCompletionsColumns({
    onIssue,
    onReplace,
    onDownload,
    pendingId,
    downloadingId,
  });

  return (
    <DataTable
      data={data}
      columns={columns}
      keyExtractor={(item) => item.id}
    />
  );
}
