"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { BackButton } from "@/components/atoms/back-button";
import { Button } from "@/components/atoms/button";
import { StatusBadge } from "@/components/atoms/status-badge";
import { Card } from "@/components/ui/card";
import { DeleteConfirmationModal } from "@/components/molecules/modals/delete-confirmation-modal";
import { COURSE_LEVEL_LABELS } from "@/constants/course-levels";
import { useDeleteConfirmation } from "@/hooks/use-delete-confirmation";
import { validateCurriculum, type CourseFormValues } from "@/schemas/course-schema";
import {
  buildDefaultPracticeAssignmentFormValues,
  practiceAssignmentFormSchema,
  type PracticeAssignmentFormValues,
} from "@/schemas/practice-assignment-schema";
import {
  getCourseById,
  getCourseBySlug,
  type LmsCourseDetail,
} from "@/services/courses.service";
import { getPracticeAssignmentByCourseId } from "@/services/practice-assignments.service";
import { listInstructors } from "@/services/instructors.service";
import {
  CourseEditorTabs,
  parseCourseEditorTab,
  type CourseEditorTabId,
} from "./course-editor-tabs";
import {
  CurriculumEditor,
  mapCourseToCurriculumDraft,
  mapCurriculumDraftToInput,
  type ModuleDraftState,
} from "./curriculum-editor";
import { CourseForm } from "./course-form";
import { PracticeAssignmentEditor } from "./practice-assignment-editor";
import {
  mapFormValuesToInput,
  useCourseEditorForm,
} from "../_hooks/use-course-editor-form";
import { getMutationErrorMessage } from "../_hooks/use-courses-actions";
import { useCourseMutations } from "../_hooks/use-course-mutations";
import {
  practiceAssignmentQueryKey,
  usePracticeAssignmentMutations,
} from "../_hooks/use-practice-assignment-mutations";

interface CourseEditorProps {
  course?: LmsCourseDetail | null;
  isCreate?: boolean;
}

export function CourseEditor({ course, isCreate = false }: CourseEditorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    createMutation,
    updateMutation,
    deleteMutation,
    publishMutation,
    unpublishMutation,
    replaceCurriculumMutation,
  } = useCourseMutations();
  const deleteConfirmation = useDeleteConfirmation({
    title: "Delete this course?",
    description: "This cannot be undone.",
  });

  const { form, setSlugTouched, validateForm } = useCourseEditorForm({
    course,
    isCreate,
  });

  const requestedTab = parseCourseEditorTab(searchParams.get("tab"));
  const activeTab: CourseEditorTabId = isCreate ? "overview" : requestedTab;
  const lockedTabIds: CourseEditorTabId[] = isCreate
    ? ["curriculum", "practice-assignment"]
    : [];

  const setActiveTab = (tab: CourseEditorTabId) => {
    if (isCreate && tab !== "overview") return;

    const params = new URLSearchParams(searchParams.toString());
    if (tab === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", tab);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Create page only supports Overview — drop stale ?tab= from the URL.
  useEffect(() => {
    if (!isCreate || !searchParams.get("tab")) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tab");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [isCreate, pathname, router, searchParams]);

  // Old Final Project tab links → Overview.
  useEffect(() => {
    if (searchParams.get("tab") !== "final-project") return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tab");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const instructorsQuery = useQuery({
    queryKey: ["lms-instructors", "active"],
    queryFn: async () => {
      const { data, error } = await listInstructors({ activeOnly: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const practiceAssignmentQuery = useQuery({
    queryKey: practiceAssignmentQueryKey(course?.id ?? "new"),
    enabled: Boolean(course?.id),
    queryFn: async () => {
      if (!course?.id) return null;
      const { data, error } = await getPracticeAssignmentByCourseId(course.id);
      if (error) throw error;
      return data;
    },
  });

  const {
    upsertMutation: upsertPracticeAssignmentMutation,
    deleteMutation: deletePracticeAssignmentMutation,
  } = usePracticeAssignmentMutations(course?.id ?? "");

  const [curriculum, setCurriculum] = useState<ModuleDraftState[]>(() =>
    course ? mapCourseToCurriculumDraft(course) : [],
  );

  const [practiceAssignmentForm, setPracticeAssignmentForm] =
    useState<PracticeAssignmentFormValues>(
      buildDefaultPracticeAssignmentFormValues,
    );

  useEffect(() => {
    const assignment = practiceAssignmentQuery.data;
    if (!assignment) {
      setPracticeAssignmentForm(buildDefaultPracticeAssignmentFormValues());
      return;
    }
    setPracticeAssignmentForm({
      title: assignment.title,
      background: assignment.background,
      mission: assignment.mission,
      tables_note: assignment.tables_note,
      deliverables: assignment.deliverables,
      setup_guide_title: assignment.setup_guide_title,
      setup_guide_url: assignment.setup_guide_url,
      is_published: assignment.is_published,
      tasks: assignment.tasks.map((task) => ({
        id: task.id,
        title: task.title,
        difficulty: task.difficulty,
        context: task.context,
        question: task.question,
        why_it_matters: task.why_it_matters,
        hint: task.hint,
      })),
    });
  }, [practiceAssignmentQuery.data]);

  const isBusy =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending ||
    publishMutation.isPending ||
    unpublishMutation.isPending ||
    replaceCurriculumMutation.isPending ||
    upsertPracticeAssignmentMutation.isPending ||
    deletePracticeAssignmentMutation.isPending;

  const isPublished = !isCreate && course?.status === "published";

  const ensureUniqueSlug = async (slug: string, excludeId?: string) => {
    const { data: existing, error } = await getCourseBySlug(slug, excludeId);
    if (error) {
      throw error;
    }
    if (existing) {
      form.setError("slug", { message: "This slug is already in use" });
      return false;
    }
    return true;
  };

  const getValidatedValues = async (): Promise<CourseFormValues | null> => {
    const values = validateForm();
    if (!values) {
      toast.error("Please fix the form errors");
      return null;
    }
    const slugOk = await ensureUniqueSlug(values.slug, course?.id);
    return slugOk ? values : null;
  };

  const handleCreate = async (publish: boolean) => {
    try {
      const values = await getValidatedValues();
      if (!values) return;

      const created = await createMutation.mutateAsync({
        ...mapFormValuesToInput(values),
        status: publish ? "published" : "draft",
      });
      toast.success(publish ? "Course published" : "Draft saved");
      router.push(created ? `/courses/${created.id}/edit` : "/courses");
    } catch (error) {
      console.error("Error creating course:", error);
      toast.error(
        getMutationErrorMessage(error, "Failed to save course. Please try again."),
      );
    }
  };

  const handleSaveDetails = async () => {
    if (!course) return;
    try {
      const values = await getValidatedValues();
      if (!values) return;

      await updateMutation.mutateAsync({
        id: course.id,
        input: mapFormValuesToInput(values),
      });
      toast.success("Changes saved");
    } catch (error) {
      console.error("Error saving course:", error);
      toast.error(
        getMutationErrorMessage(error, "Failed to save course. Please try again."),
      );
    }
  };

  const handlePublishToggle = async () => {
    if (!course) return;
    try {
      if (isPublished) {
        await unpublishMutation.mutateAsync(course.id);
        toast.success("Course unpublished");
      } else {
        await publishMutation.mutateAsync(course.id);
        toast.success("Course published");
      }
    } catch (error) {
      console.error("Error changing course status:", error);
      toast.error(
        getMutationErrorMessage(error, "Failed to update course status."),
      );
    }
  };

  const handleSaveCurriculum = async () => {
    if (!course) return;

    const problem = validateCurriculum(curriculum);
    if (problem) {
      toast.error(problem);
      return;
    }

    try {
      await replaceCurriculumMutation.mutateAsync({
        courseId: course.id,
        modules: mapCurriculumDraftToInput(curriculum),
      });

      // Reload so new rows get their real ids before the next save.
      const { data: fresh } = await getCourseById(course.id);
      if (fresh) {
        setCurriculum(mapCourseToCurriculumDraft(fresh));
      }
      toast.success("Curriculum saved");
    } catch (error) {
      console.error("Error saving curriculum:", error);
      toast.error(
        getMutationErrorMessage(
          error,
          "Failed to save curriculum. Reload the page and try again.",
        ),
      );
    }
  };

  const handleDelete = async () => {
    if (!course) return;

    if (course.status === "published") {
      toast.error("Unpublish the course before deleting it");
      return;
    }

    try {
      await deleteMutation.mutateAsync(course.id);
      toast.success("Course deleted");
      router.push("/courses");
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error(getMutationErrorMessage(error, "Failed to delete course."));
      deleteConfirmation.closeConfirmation();
    }
  };

  const handleSavePracticeAssignment = async () => {
    if (!course) return;

    const parsed = practiceAssignmentFormSchema.safeParse(practiceAssignmentForm);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      toast.error(issue?.message ?? "Please fix the practice assignment form");
      return;
    }

    try {
      const saved = await upsertPracticeAssignmentMutation.mutateAsync({
        title: parsed.data.title,
        background: parsed.data.background,
        mission: parsed.data.mission,
        tables_note: parsed.data.tables_note,
        deliverables: parsed.data.deliverables,
        setup_guide_title: parsed.data.setup_guide_title,
        setup_guide_url: parsed.data.setup_guide_url,
        is_published: parsed.data.is_published,
        tasks: parsed.data.tasks,
      });
      if (saved) {
        setPracticeAssignmentForm({
          title: saved.title,
          background: saved.background,
          mission: saved.mission,
          tables_note: saved.tables_note,
          deliverables: saved.deliverables,
          setup_guide_title: saved.setup_guide_title,
          setup_guide_url: saved.setup_guide_url,
          is_published: saved.is_published,
          tasks: saved.tasks.map((task) => ({
            id: task.id,
            title: task.title,
            difficulty: task.difficulty,
            context: task.context,
            question: task.question,
            why_it_matters: task.why_it_matters,
            hint: task.hint,
          })),
        });
      }
      toast.success("Practice assignment saved");
    } catch (error) {
      console.error("Error saving practice assignment:", error);
      toast.error(
        getMutationErrorMessage(error, "Failed to save practice assignment."),
      );
    }
  };

  const handleDeletePracticeAssignment = async () => {
    if (!course || !practiceAssignmentQuery.data) return;
    try {
      await deletePracticeAssignmentMutation.mutateAsync();
      setPracticeAssignmentForm(buildDefaultPracticeAssignmentFormValues());
      toast.success("Practice assignment removed");
    } catch (error) {
      console.error("Error deleting practice assignment:", error);
      toast.error(
        getMutationErrorMessage(error, "Failed to remove practice assignment."),
      );
    }
  };

  return (
    <>
      <div className="space-y-8">
        <div className="flex w-full flex-col items-start gap-4">
          <BackButton href="/courses" />
          <div className="w-full space-y-3">
            <h1 className="text-3xl font-bold tracking-tight">
              {isCreate ? "New course" : "Edit course"}
            </h1>
            {!isCreate && course ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-periwinkle/50 bg-brand-pale/20 px-3 py-2">
                <StatusBadge status={course.status} />
                <span className="rounded-full bg-background px-3 py-1 text-xs text-muted-foreground">
                  {COURSE_LEVEL_LABELS[course.level]}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <CourseEditorTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          lockedTabIds={lockedTabIds}
        />

        {activeTab === "overview" ? (
          <section className="space-y-6">
            <Card className="p-6">
              <CourseForm
                form={form}
                onSlugManualEdit={() => setSlugTouched(true)}
                instructors={instructorsQuery.data ?? []}
                instructorsLoading={instructorsQuery.isPending}
              />
            </Card>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row">
                {isCreate ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleCreate(false)}
                    >
                      Save draft
                    </Button>
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleCreate(true)}
                    >
                      Publish
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      disabled={isBusy}
                      onClick={handleSaveDetails}
                    >
                      Save details
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={handlePublishToggle}
                    >
                      {isPublished ? "Unpublish" : "Publish"}
                    </Button>
                  </>
                )}
              </div>

              {!isCreate && course ? (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isBusy || isPublished}
                  title={
                    isPublished
                      ? "Unpublish the course before deleting it"
                      : undefined
                  }
                  onClick={() =>
                    deleteConfirmation.openConfirmation(
                      course,
                      `Delete "${course.title}"?`,
                      "This removes the course, its modules, and lessons. Courses with entitlements cannot be deleted.",
                    )
                  }
                >
                  Delete
                </Button>
              ) : null}
            </div>

            {isCreate ? (
              <p className="text-sm text-muted-foreground">
                Save the course first to unlock Curriculum and Practice
                assignment.
              </p>
            ) : null}
          </section>
        ) : null}

        {activeTab === "curriculum" && !isCreate && course ? (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight">
                  Curriculum
                </h2>
                <p className="text-sm text-muted-foreground">
                  Modules and lessons are saved separately from course details.
                </p>
              </div>
              <Button
                type="button"
                disabled={isBusy}
                onClick={handleSaveCurriculum}
              >
                Save curriculum
              </Button>
            </div>

            <CurriculumEditor
              modules={curriculum}
              onChange={setCurriculum}
              instructors={instructorsQuery.data ?? []}
              instructorsLoading={instructorsQuery.isPending}
              disabled={isBusy}
            />
          </section>
        ) : null}

        {activeTab === "practice-assignment" && !isCreate && course ? (
          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight">
                  Practice assignment
                </h2>
                <p className="text-sm text-muted-foreground">
                  TheLook case brief + Intermediate / Advanced questions. Not
                  graded — no learner upload.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {practiceAssignmentQuery.data ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={handleDeletePracticeAssignment}
                  >
                    Remove
                  </Button>
                ) : null}
                <Button
                  type="button"
                  disabled={isBusy || practiceAssignmentQuery.isPending}
                  onClick={handleSavePracticeAssignment}
                >
                  Save practice assignment
                </Button>
              </div>
            </div>

            {practiceAssignmentQuery.isPending ? (
              <p className="text-sm text-muted-foreground">
                Loading practice assignment…
              </p>
            ) : practiceAssignmentQuery.isError ? (
              <p className="text-sm text-destructive">
                Could not load practice assignment. Apply the{" "}
                <span className="font-mono text-xs">
                  lms_practice_assignments
                </span>{" "}
                migration if you have not yet.
              </p>
            ) : (
              <Card className="p-4 sm:p-6">
                <PracticeAssignmentEditor
                  value={practiceAssignmentForm}
                  onChange={setPracticeAssignmentForm}
                  disabled={isBusy}
                />
              </Card>
            )}
          </section>
        ) : null}
      </div>

      <DeleteConfirmationModal
        open={deleteConfirmation.isOpen}
        onOpenChange={deleteConfirmation.setOpen}
        title={deleteConfirmation.title}
        description={deleteConfirmation.description}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}
