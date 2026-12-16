"use client";

import { DataTable } from "@/components/molecules/data-table";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { courseCompletionsColumns } from "./columns";

interface CourseCompletionsTableProps {
  data: LmsCourseCompletionListItem[];
  onMarkIssued: (item: LmsCourseCompletionListItem) => void;
  pendingId?: string | null;
}

export function CourseCompletionsTable({
  data,
  onMarkIssued,
  pendingId,
}: CourseCompletionsTableProps) {
  const columns = courseCompletionsColumns({ onMarkIssued, pendingId });

  return (
    <DataTable
      data={data}
      columns={columns}
      keyExtractor={(item) => item.id}
    />
  );
}
