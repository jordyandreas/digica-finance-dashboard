"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { BackButton } from "@/components/atoms/back-button";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/ui/card";
import { DeleteConfirmationModal } from "@/components/molecules/modals/delete-confirmation-modal";
import { useDeleteConfirmation } from "@/hooks/use-delete-confirmation";
import {
  buildDefaultInstructorFormValues,
  instructorFormSchema,
  type InstructorFormValues,
} from "@/schemas/instructor-schema";
import type { LmsInstructor } from "@/services/instructors.service";
import { slugifyFromTitle } from "@/utils/slugify";
import { InstructorForm } from "./instructor-form";
import { useInstructorMutations } from "../_hooks/use-instructor-mutations";

function mapInstructorToForm(instructor: LmsInstructor): InstructorFormValues {
  return {
    name: instructor.name,
    slug: instructor.slug,
    role: instructor.role ?? "",
    company: instructor.company ?? "",
    image_url: instructor.image_url,
    sort_order: String(instructor.sort_order ?? 0),
    is_active: instructor.is_active,
    show_on_landing: instructor.show_on_landing,
    is_landing_lead: instructor.is_landing_lead,
  };
}

function mapFormToInput(values: InstructorFormValues) {
  const sort = Number.parseInt(values.sort_order.trim() || "0", 10);
  return {
    name: values.name.trim(),
    slug: values.slug.trim(),
    role: values.role.trim(),
    company: values.company.trim(),
    image_url: values.image_url.trim(),
    sort_order: Number.isFinite(sort) ? sort : 0,
    is_active: values.is_active,
    show_on_landing: values.show_on_landing,
    is_landing_lead: values.is_landing_lead,
  };
}

type InstructorEditorProps = {
  instructor?: LmsInstructor | null;
  isCreate?: boolean;
};

export function InstructorEditor({
  instructor,
  isCreate = false,
}: InstructorEditorProps) {
  const router = useRouter();
  const { createMutation, updateMutation, deleteMutation } =
    useInstructorMutations();
  const deleteConfirmation = useDeleteConfirmation({
    title: "Delete this instructor?",
    description: "This cannot be undone.",
  });
  const [slugTouched, setSlugTouched] = useState(!isCreate);

  const form = useForm<InstructorFormValues>({
    defaultValues: instructor
      ? mapInstructorToForm(instructor)
      : buildDefaultInstructorFormValues(),
  });

  const name = form.watch("name");

  useEffect(() => {
    if (!isCreate || slugTouched || !name.trim()) return;
    form.setValue("slug", slugifyFromTitle(name), { shouldDirty: true });
  }, [form, isCreate, name, slugTouched]);

  const isBusy =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  const validate = () => {
    form.clearErrors();
    const parsed = instructorFormSchema.safeParse(form.getValues());
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") {
          form.setError(field as keyof InstructorFormValues, {
            message: issue.message,
          });
        }
      }
      toast.error("Please fix the form errors");
      return null;
    }
    return parsed.data;
  };

  const handleSave = async () => {
    const values = validate();
    if (!values) return;
    const input = mapFormToInput(values);

    try {
      if (isCreate) {
        const created = await createMutation.mutateAsync(input);
        toast.success("Instructor created");
        router.push(
          created ? `/instructors/${created.id}/edit` : "/instructors",
        );
        return;
      }
      if (!instructor) return;
      await updateMutation.mutateAsync({ id: instructor.id, input });
      toast.success("Instructor saved");
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save instructor",
      );
    }
  };

  return (
    <>
      <div className="space-y-8">
        <div className="flex w-full flex-col items-start gap-4">
          <BackButton href="/instructors" />
          <h1 className="text-3xl font-bold tracking-tight">
            {isCreate ? "New instructor" : "Edit instructor"}
          </h1>
        </div>

        <Card className="p-6">
          <InstructorForm
            form={form}
            onSlugManualEdit={() => setSlugTouched(true)}
          />
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button type="button" disabled={isBusy} onClick={() => void handleSave()}>
            {isCreate ? "Create instructor" : "Save changes"}
          </Button>

          {!isCreate && instructor ? (
            <Button
              type="button"
              variant="destructive"
              disabled={isBusy}
              onClick={() =>
                deleteConfirmation.openConfirmation(
                  instructor,
                  `Delete "${instructor.name}"?`,
                )
              }
            >
              Delete
            </Button>
          ) : null}
        </div>
      </div>

      <DeleteConfirmationModal
        open={deleteConfirmation.isOpen}
        onOpenChange={deleteConfirmation.setOpen}
        title={deleteConfirmation.title}
        description={deleteConfirmation.description}
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
        onConfirm={async () => {
          if (!instructor) return;
          try {
            await deleteMutation.mutateAsync(instructor.id);
            toast.success("Instructor deleted");
            router.push("/instructors");
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Failed to delete instructor",
            );
            throw error;
          }
        }}
      />
    </>
  );
}
