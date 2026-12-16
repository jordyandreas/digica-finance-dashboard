"use client";

import { BadgeCheck } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { CopyableText } from "@/components/atoms/copyable-text";
import { StatusBadge } from "@/components/atoms/status-badge";
import { ColumnDef } from "@/components/molecules/data-table/data-table.types";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { formatDateTime } from "@/utils/date";

interface CourseCompletionsColumnsProps {
  onMarkIssued: (item: LmsCourseCompletionListItem) => void;
  pendingId?: string | null;
}

export function courseCompletionsColumns({
  onMarkIssued,
  pendingId,
}: CourseCompletionsColumnsProps): ColumnDef<LmsCourseCompletionListItem>[] {
  return [
    {
      accessorKey: "user_full_name",
      header: "Learner",
      enableSorting: true,
      cell: (item) => {
        const name =
          item.user_full_name?.trim() ||
          item.user_email?.trim() ||
          "No name";
        return (
          <div className="min-w-[14rem] space-y-1">
            <CopyableText
              value={name}
              label="Name"
              valueClassName="font-medium text-foreground"
            />
            <div className="text-xs text-muted-foreground">
              <CopyableText
                value={item.user_email}
                emptyLabel="—"
                label="Email"
              />
            </div>
            <div className="text-xs text-muted-foreground">
              <CopyableText
                value={item.user_phone}
                emptyLabel="—"
                label="Phone"
                valueClassName="tabular-nums"
              />
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "course_title",
      header: "Course",
      enableSorting: true,
      cell: (item) => item.course_title || "—",
    },
    {
      accessorKey: "completed_at",
      header: "Completed",
      enableSorting: true,
      cell: (item) => formatDateTime(item.completed_at),
    },
    {
      accessorKey: "status",
      header: "Status",
      enableSorting: true,
      cell: (item) => <StatusBadge status={item.status} />,
    },
    {
      accessorKey: "issued_at",
      header: "Issued",
      enableSorting: true,
      cell: (item) =>
        item.issued_at ? formatDateTime(item.issued_at) : "—",
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: (item) => {
        if (item.status === "issued") {
          return (
            <span className="text-xs text-muted-foreground">Issued</span>
          );
        }
        return (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pendingId === item.id}
            onClick={() => onMarkIssued(item)}
            className="gap-1.5"
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            Mark issued
          </Button>
        );
      },
    },
  ];
}
