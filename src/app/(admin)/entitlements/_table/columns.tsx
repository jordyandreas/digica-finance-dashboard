"use client";

import { Pencil, RotateCcw, ShieldOff } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { CopyableText } from "@/components/atoms/copyable-text";
import { StatusBadge } from "@/components/atoms/status-badge";
import { ColumnDef } from "@/components/molecules/data-table/data-table.types";
import type { LmsEntitlementListItem } from "@/services/entitlements.service";
import { formatDateTime } from "@/utils/date";

interface EntitlementsColumnsProps {
  onEdit: (entitlement: LmsEntitlementListItem) => void;
  onRevoke: (entitlement: LmsEntitlementListItem) => void;
  onReactivate: (entitlement: LmsEntitlementListItem) => void;
  pendingId?: string | null;
}

export function entitlementsColumns({
  onEdit,
  onRevoke,
  onReactivate,
  pendingId,
}: EntitlementsColumnsProps): ColumnDef<LmsEntitlementListItem>[] {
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
      accessorKey: "status",
      header: "Status",
      enableSorting: true,
      cell: (item) => <StatusBadge status={item.status} />,
    },
    {
      accessorKey: "starts_at",
      header: "Starts",
      enableSorting: true,
      cell: (item) => formatDateTime(item.starts_at),
    },
    {
      accessorKey: "ends_at",
      header: "Ends",
      enableSorting: true,
      cell: (item) => (item.ends_at ? formatDateTime(item.ends_at) : "No expiry"),
    },
    {
      accessorKey: "notes",
      header: "Notes",
      enableSorting: false,
      cell: (item) => (
        <span className="line-clamp-2 max-w-xs text-sm text-muted-foreground">
          {item.notes || "—"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: (item) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pendingId === item.id}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(item);
            }}
          >
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          {item.status === "active" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pendingId === item.id}
              onClick={(event) => {
                event.stopPropagation();
                onRevoke(item);
              }}
            >
              <ShieldOff className="h-4 w-4 text-destructive" />
              Revoke
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pendingId === item.id}
              onClick={(event) => {
                event.stopPropagation();
                onReactivate(item);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ];
}
