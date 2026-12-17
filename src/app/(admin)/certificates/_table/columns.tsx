"use client";

import { BadgeCheck, Download, FileUp, Replace } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { CopyableText } from "@/components/atoms/copyable-text";
import { StatusBadge } from "@/components/atoms/status-badge";
import { ColumnDef } from "@/components/molecules/data-table/data-table.types";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { formatDateTime } from "@/utils/date";

interface CourseCompletionsColumnsProps {
  onIssue: (item: LmsCourseCompletionListItem) => void;
  onReplace: (item: LmsCourseCompletionListItem) => void;
  onDownload: (item: LmsCourseCompletionListItem) => void;
  pendingId?: string | null;
  downloadingId?: string | null;
}

export function courseCompletionsColumns({
  onIssue,
  onReplace,
  onDownload,
  pendingId,
  downloadingId,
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
      cell: (item) => (
        <div className="space-y-1">
          <StatusBadge status={item.status} />
          {item.status === "issued" && item.certificate_storage_path ? (
            <p className="text-xs text-muted-foreground">PDF attached</p>
          ) : null}
        </div>
      ),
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
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={
                  !item.certificate_storage_path || downloadingId === item.id
                }
                onClick={() => onDownload(item)}
                className="gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                {downloadingId === item.id ? "Opening…" : "PDF"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={pendingId === item.id}
                onClick={() => onReplace(item)}
                className="gap-1.5"
              >
                <Replace className="h-3.5 w-3.5" />
                Replace
              </Button>
            </div>
          );
        }
        return (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pendingId === item.id}
            onClick={() => onIssue(item)}
            className="gap-1.5"
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            Issue certificate
            <FileUp className="h-3.5 w-3.5 opacity-70" />
          </Button>
        );
      },
    },
  ];
}
