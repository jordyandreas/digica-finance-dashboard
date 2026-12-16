"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createInstructor,
  deleteInstructor,
  updateInstructor,
  type UpsertInstructorInput,
} from "@/services/instructors.service";

export function useInstructorMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["lms-instructors"] });
  };

  const createMutation = useMutation({
    mutationFn: async (input: UpsertInstructorInput) => {
      const { data, error } = await createInstructor(input);
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string;
      input: Partial<UpsertInstructorInput>;
    }) => {
      const { data, error } = await updateInstructor(id, input);
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await deleteInstructor(id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { createMutation, updateMutation, deleteMutation };
}
