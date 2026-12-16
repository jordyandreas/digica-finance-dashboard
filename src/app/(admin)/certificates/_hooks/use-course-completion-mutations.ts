"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { courseCompletionsQueryKey } from "./use-course-completions";

export function useCourseCompletionMutations() {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: courseCompletionsQueryKey });
  };

  const markIssuedMutation = useMutation({
    mutationFn: async ({
      id,
      notes,
    }: {
      id: string;
      notes?: string | null;
    }) => {
      const { markCourseCompletionIssued } = await import(
        "@/services/course-completions.service"
      );
      const { data, error } = await markCourseCompletionIssued(id, notes);
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  return { markIssuedMutation };
}
