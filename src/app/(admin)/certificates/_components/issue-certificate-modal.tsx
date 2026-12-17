"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/molecules/modals/modal";
import { Button } from "@/components/atoms/button";
import { Textarea } from "@/components/ui/textarea";
import type { LmsCourseCompletionListItem } from "@/services/course-completions.service";

interface IssueCertificateModalProps {
  open: boolean;
  mode: "issue" | "replace";
  item: LmsCourseCompletionListItem | null;
  isPending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payload: { file: File; notes: string }) => Promise<void>;
}

export function IssueCertificateModal({
  open,
  mode,
  item,
  isPending = false,
  onOpenChange,
  onConfirm,
}: IssueCertificateModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setFile(null);
      setNotes("");
      setLocalError(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }
    setNotes(item?.notes ?? "");
    setFile(null);
    setLocalError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, [open, item]);

  const learnerLabel =
    item?.user_full_name?.trim() ||
    item?.user_email?.trim() ||
    item?.user_id ||
    "Learner";

  const handleApply = async () => {
    if (!file) {
      setLocalError("Upload a PDF before continuing.");
      return;
    }
    setLocalError(null);
    await onConfirm({ file, notes });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={mode === "replace" ? "Replace certificate PDF" : "Issue certificate"}
      description={
        item
          ? `${learnerLabel} · ${item.course_title ?? "Course"}`
          : undefined
      }
      applyLabel={
        isPending
          ? mode === "replace"
            ? "Replacing…"
            : "Issuing…"
          : mode === "replace"
            ? "Replace PDF"
            : "Issue certificate"
      }
      applyDisabled={isPending || !file}
      onApply={handleApply}
      onCancel={() => onOpenChange(false)}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Certificate PDF
          </label>
          <p className="text-xs text-muted-foreground">
            Upload the e-certificate PDF for this learner (max 10MB).
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              disabled={isPending}
              onChange={(event) => {
                const next = event.target.files?.[0] ?? null;
                setFile(next);
                setLocalError(null);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() => inputRef.current?.click()}
            >
              {file ? "Change PDF" : "Choose PDF"}
            </Button>
            {file ? (
              <span className="truncate text-sm text-muted-foreground">
                {file.name}
              </span>
            ) : item?.certificate_file_name ? (
              <span className="truncate text-sm text-muted-foreground">
                Current: {item.certificate_file_name}
              </span>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="certificate-notes"
            className="text-sm font-medium text-foreground"
          >
            Notes (optional)
          </label>
          <Textarea
            id="certificate-notes"
            value={notes}
            disabled={isPending}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Internal note, e.g. WhatsApp sent"
            rows={3}
          />
        </div>

        {localError ? (
          <p className="text-sm text-destructive">{localError}</p>
        ) : null}
      </div>
    </Modal>
  );
}
