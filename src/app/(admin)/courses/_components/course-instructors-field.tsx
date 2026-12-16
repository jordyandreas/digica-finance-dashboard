"use client";

import { useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/atoms/button";
import type { CourseFormValues } from "@/schemas/course-schema";
import type { LmsInstructor } from "@/services/instructors.service";
import { cn } from "@/lib/utils";

type CourseInstructorsFieldProps = {
  form: UseFormReturn<CourseFormValues>;
  instructors: LmsInstructor[];
  isLoading?: boolean;
};

export function CourseInstructorsField({
  form,
  instructors,
  isLoading = false,
}: CourseInstructorsFieldProps) {
  const selectedIds = form.watch("instructor_ids") ?? [];
  const error = form.formState.errors.instructor_ids?.message;

  const byId = useMemo(() => {
    const map = new Map<string, LmsInstructor>();
    for (const instructor of instructors) {
      map.set(instructor.id, instructor);
    }
    return map;
  }, [instructors]);

  const selected = selectedIds
    .map((id) => byId.get(id))
    .filter((item): item is LmsInstructor => Boolean(item));

  const available = instructors.filter(
    (instructor) => !selectedIds.includes(instructor.id),
  );

  const setIds = (next: string[]) => {
    form.setValue("instructor_ids", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const addInstructor = (id: string) => {
    if (selectedIds.includes(id)) return;
    setIds([...selectedIds, id]);
  };

  const removeInstructor = (id: string) => {
    setIds(selectedIds.filter((item) => item !== id));
  };

  const moveInstructor = (id: string, direction: -1 | 1) => {
    const index = selectedIds.indexOf(id);
    if (index < 0) return;
    const target = index + direction;
    if (target < 0 || target >= selectedIds.length) return;
    const next = [...selectedIds];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item!);
    setIds(next);
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-brand-deep">Course instructors</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick who teaches this course. Order here is the order shown on the LMS
          course page. Manage the catalog under Instructors.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading instructors…</p>
      ) : null}

      {selected.length > 0 ? (
        <ul className="space-y-2 rounded-xl border border-brand-periwinkle/50 bg-background/70 p-3">
          {selected.map((instructor, index) => (
            <li
              key={instructor.id}
              className="flex items-center gap-2 rounded-lg border border-zinc-200/80 bg-white px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900">
                  {index + 1}. {instructor.name}
                </p>
                <p className="truncate text-xs text-zinc-500">
                  {instructor.role}
                  {instructor.company ? ` · ${instructor.company}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={index === 0}
                  onClick={() => moveInstructor(instructor.id, -1)}
                  aria-label={`Move ${instructor.name} up`}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={index === selected.length - 1}
                  onClick={() => moveInstructor(instructor.id, 1)}
                  aria-label={`Move ${instructor.name} down`}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeInstructor(instructor.id)}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-zinc-300 px-3 py-4 text-sm text-muted-foreground">
          No instructors selected yet.
        </p>
      )}

      {available.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {available.map((instructor) => (
            <button
              key={instructor.id}
              type="button"
              onClick={() => addInstructor(instructor.id)}
              className={cn(
                "rounded-full border border-brand-periwinkle/60 bg-white px-3 py-1.5 text-xs font-medium text-brand-deep",
                "transition hover:bg-brand-pale/40",
              )}
            >
              + {instructor.name}
            </button>
          ))}
        </div>
      ) : instructors.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          All active instructors are already assigned.
        </p>
      ) : !isLoading ? (
        <p className="text-xs text-muted-foreground">
          No instructors in the catalog yet. Add them under Instructors first.
        </p>
      ) : null}

      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
