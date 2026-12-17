"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  buildCertificateStoragePath,
  uploadCertificatePdf,
} from "@/services/certificate-storage.service";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { courseCompletionsQueryKey } from "./use-course-completions";

export type IssueCertificateInput = {
  item: LmsCourseCompletionListItem;
  file: File;
  notes?: string | null;
  mode: "issue" | "replace";
};

export function useCourseCompletionMutations() {
  const queryClient = useQueryClient();

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: courseCompletionsQueryKey });
  };

  const issueCertificateMutation = useMutation({
    mutationFn: async ({ item, file, notes, mode }: IssueCertificateInput) => {
      const path = buildCertificateStoragePath({
        userId: item.user_id,
        courseId: item.course_id,
        completionId: item.id,
      });

      const { error: uploadError } = await uploadCertificatePdf(path, file);
      if (uploadError) throw uploadError;

      if (mode === "replace") {
        const { replaceCourseCompletionCertificate } = await import(
          "@/services/course-completions.service"
        );
        const { data, error } = await replaceCourseCompletionCertificate({
          id: item.id,
          certificateStoragePath: path,
          certificateFileName: file.name,
          notes,
        });
        if (error) throw error;
        return data;
      }

      const { markCourseCompletionIssued } = await import(
        "@/services/course-completions.service"
      );
      const { data, error } = await markCourseCompletionIssued({
        id: item.id,
        notes,
        certificateStoragePath: path,
        certificateFileName: file.name,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });

  return { issueCertificateMutation };
}
