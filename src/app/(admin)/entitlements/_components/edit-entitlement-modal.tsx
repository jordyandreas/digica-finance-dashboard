"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/molecules/modals";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { LmsCourse } from "@/services/courses.service";
import type { LmsEntitlementListItem } from "@/services/entitlements.service";

const inputClassName =
  "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Date input (YYYY-MM-DD) -> end-of-day local time as ISO string. */
export function endOfDayIso(dateValue: string): string | null {
  if (!dateValue) return null;
  const date = new Date(`${dateValue}T23:59:59`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

type EditEntitlementModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entitlement: LmsEntitlementListItem | null;
  courses: Array<Pick<LmsCourse, "id" | "title" | "status">>;
  isSaving?: boolean;
  onSave: (input: {
    course_id: string;
    ends_at: string | null;
    notes: string;
  }) => Promise<void>;
};

export function EditEntitlementModal({
  open,
  onOpenChange,
  entitlement,
  courses,
  isSaving = false,
  onSave,
}: EditEntitlementModalProps) {
  const [courseId, setCourseId] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!entitlement || !open) return;
    setCourseId(entitlement.course_id);
    setEndsAt(toDateInputValue(entitlement.ends_at));
    setNotes(entitlement.notes ?? "");
  }, [entitlement, open]);

  const learnerLabel =
    entitlement?.user_full_name?.trim() ||
    entitlement?.user_email?.trim() ||
    "this learner";

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Edit entitlement"
      description={`Update course or end date for ${learnerLabel}.`}
      applyLabel={isSaving ? "Saving…" : "Save changes"}
      applyDisabled={isSaving || !courseId}
      onApply={async () => {
        if (!courseId) return;
        await onSave({
          course_id: courseId,
          ends_at: endOfDayIso(endsAt),
          notes,
        });
      }}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Course</label>
          <Select value={courseId} onValueChange={setCourseId} disabled={isSaving}>
            <SelectTrigger>
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                  {course.status !== "published" ? ` (${course.status})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="edit-entitlement-ends">
            Ends on
          </label>
          <input
            id="edit-entitlement-ends"
            type="date"
            className={inputClassName}
            value={endsAt}
            disabled={isSaving}
            onChange={(event) => setEndsAt(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Leave blank for no expiry (lifetime access).
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="edit-entitlement-notes">
            Notes
          </label>
          <Textarea
            id="edit-entitlement-notes"
            rows={3}
            value={notes}
            disabled={isSaving}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Optional admin notes"
          />
        </div>
      </div>
    </Modal>
  );
}
