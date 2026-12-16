"use client";

import { useQuery } from "@tanstack/react-query";
import { listInstructors } from "@/services/instructors.service";

export function useInstructors(activeOnly = false) {
  return useQuery({
    queryKey: ["lms-instructors", { activeOnly }],
    queryFn: async () => {
      const { data, error } = await listInstructors({ activeOnly });
      if (error) throw error;
      return data ?? [];
    },
  });
}
