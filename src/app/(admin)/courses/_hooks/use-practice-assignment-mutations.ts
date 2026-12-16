"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpsertPracticeAssignmentInput } from "@/services/practice-assignments.service";
import { courseQueryKey, coursesQueryKey } from "./use-courses";

export function practiceAssignmentQueryKey(courseId: string) {
  return ["lms-practice-assignment", courseId] as const;
}

export function usePracticeAssignmentMutations(courseId: string) {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: practiceAssignmentQueryKey(courseId),
    });
    await queryClient.invalidateQueries({ queryKey: courseQueryKey(courseId) });
    await queryClient.invalidateQueries({ queryKey: coursesQueryKey });
  };

  const upsertMutation = useMutation({
    mutationFn: async (input: UpsertPracticeAssignmentInput) => {
      const { upsertPracticeAssignment } = await import(
        "@/services/practice-assignments.service"
      );
      const { data, error } = await upsertPracticeAssignment(courseId, input);
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { deletePracticeAssignment } = await import(
        "@/services/practice-assignments.service"
      );
      const { error } = await deletePracticeAssignment(courseId);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { upsertMutation, deleteMutation };
}
