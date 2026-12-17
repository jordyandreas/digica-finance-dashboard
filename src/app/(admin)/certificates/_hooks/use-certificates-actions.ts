"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";
import { createCertificateSignedUrl } from "@/services/certificate-storage.service";
import { getMutationErrorMessage } from "../../courses/_hooks/use-courses-actions";
import { useCourseCompletionMutations } from "./use-course-completion-mutations";

export function useCertificatesActions() {
  const { issueCertificateMutation } = useCourseCompletionMutations();
  const [issueTarget, setIssueTarget] =
    useState<LmsCourseCompletionListItem | null>(null);
  const [issueMode, setIssueMode] = useState<"issue" | "replace">("issue");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const openIssueModal = (item: LmsCourseCompletionListItem) => {
    setIssueMode("issue");
    setIssueTarget(item);
  };

  const openReplaceModal = (item: LmsCourseCompletionListItem) => {
    setIssueMode("replace");
    setIssueTarget(item);
  };

  const closeIssueModal = () => {
    if (issueCertificateMutation.isPending) return;
    setIssueTarget(null);
  };

  const handleConfirmIssue = async ({
    file,
    notes,
  }: {
    file: File;
    notes: string;
  }) => {
    if (!issueTarget) return;

    setPendingId(issueTarget.id);
    try {
      await issueCertificateMutation.mutateAsync({
        item: issueTarget,
        file,
        notes,
        mode: issueMode,
      });
      toast.success(
        issueMode === "replace"
          ? "Certificate PDF replaced"
          : "Certificate issued",
      );
      setIssueTarget(null);
    } catch (issueError) {
      console.error("Error issuing certificate:", issueError);
      toast.error(
        getMutationErrorMessage(
          issueError,
          issueMode === "replace"
            ? "Failed to replace certificate PDF."
            : "Failed to issue certificate.",
        ),
      );
    } finally {
      setPendingId(null);
    }
  };

  const handleDownloadPdf = async (item: LmsCourseCompletionListItem) => {
    if (!item.certificate_storage_path) {
      toast.error("No PDF attached yet.");
      return;
    }

    setDownloadingId(item.id);
    try {
      const { url, error } = await createCertificateSignedUrl(
        item.certificate_storage_path,
      );
      if (error || !url) {
        throw error ?? new Error("Failed to create download link.");
      }
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (downloadError) {
      console.error("Error downloading certificate:", downloadError);
      toast.error(
        getMutationErrorMessage(downloadError, "Failed to download PDF."),
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return {
    issueTarget,
    issueMode,
    pendingId,
    downloadingId,
    isIssuePending: issueCertificateMutation.isPending,
    openIssueModal,
    openReplaceModal,
    closeIssueModal,
    handleConfirmIssue,
    handleDownloadPdf,
  };
}
