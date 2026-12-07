"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Circle, CircleDashed } from "lucide-react";
import type { ProgramModalProps } from "@/app/(admin)/programs/_modals/add-program";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useModal } from "@/hooks/use-modal";
import { cn } from "@/lib/utils";
import {
  buildProgramSetupChecklist,
  summarizeProgramSetupChecklist,
} from "@/utils/program-setup-checklist";
import { useProgramSessions } from "../attendance/_hooks/use-attendance";
import { useProgramPublicContent } from "../_hooks/use-program-public-content";
import { useProgram } from "../_hooks/useProgram";

type ProgramSetupChecklistProps = {
  programId: string;
  className?: string;
};

export function ProgramSetupChecklist({
  programId,
  className,
}: ProgramSetupChecklistProps) {
  const [showCompleted, setShowCompleted] = useState(false);
  const { data: program, isLoading: isProgramLoading } = useProgram(programId);
  const { data: sessions = [], isLoading: isSessionsLoading } =
    useProgramSessions(programId, program?.session_count ?? 0);
  const { data: publicContent, isLoading: isPublicContentLoading } =
    useProgramPublicContent(programId);
  const programModal = useModal<ProgramModalProps>("programModal");

  const isLoading =
    isProgramLoading || isSessionsLoading || isPublicContentLoading;
  const items = buildProgramSetupChecklist({
    program,
    sessions,
    publicContent,
  });
  const { requiredTotal, requiredDone, pending, completed } =
    summarizeProgramSetupChecklist(items);
  const progressPercent =
    requiredTotal > 0 ? Math.round((requiredDone / requiredTotal) * 100) : 0;

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <CardTitle className="text-xl font-semibold leading-none tracking-tight">
            Setup checklist
          </CardTitle>
          {!isLoading && requiredTotal > 0 ? (
            <span className="text-sm tabular-nums text-muted-foreground">
              {requiredDone}/{requiredTotal} completed
            </span>
          ) : null}
        </div>
        {!isLoading && requiredTotal > 0 ? (
          <div
            className="h-1.5 overflow-hidden rounded-full bg-brand-pale"
            role="progressbar"
            aria-label="Required setup progress"
            aria-valuemin={0}
            aria-valuemax={requiredTotal}
            aria-valuenow={requiredDone}
          >
            <div
              className="h-full rounded-full bg-brand-royal transition-[width]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={`checklist-skeleton-${index}`}
                className="h-10 animate-pulse rounded bg-muted"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Program details are still loading.
          </p>
        ) : (
          <div className="space-y-2">
            {pending.length > 0 ? (
              <ul className="divide-y divide-border/60">
                {pending.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-2.5 py-3 first:pt-0"
                  >
                    {item.optional ? (
                      <CircleDashed
                        className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                        aria-hidden
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-foreground">
                        {item.label}
                        {item.optional ? (
                          <span className="rounded-full border border-border/70 px-2 text-[11px] font-medium text-muted-foreground">
                            Optional
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                    {item.action === "edit_program" && program ? (
                      <Button
                        type="button"
                        variant={item.optional ? "outline" : "default"}
                        size="sm"
                        className="h-8 shrink-0 px-3 text-xs"
                        onClick={() =>
                          programModal.open({
                            program,
                            duplicateFrom: null,
                          })
                        }
                      >
                        {item.actionLabel}
                      </Button>
                    ) : null}
                    {item.action === "attendance" ? (
                      <Button
                        type="button"
                        variant={item.optional ? "outline" : "default"}
                        size="sm"
                        className="h-8 shrink-0 px-3 text-xs"
                        asChild
                      >
                        <Link href={`/programs/${programId}/attendance`}>
                          {item.actionLabel}
                        </Link>
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}

            {completed.length > 0 ? (
              <div>
                <div className="flex items-center justify-between rounded-lg bg-brand-pale/50 px-3 py-2 text-sm font-medium text-brand-royal">
                  <span>
                    {pending.length === 0
                      ? "All set — ready to promote"
                      : `${completed.length} item${completed.length === 1 ? "" : "s"} completed`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCompleted((prev) => !prev)}
                    aria-expanded={showCompleted}
                    className="rounded-sm px-1 text-xs font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showCompleted ? "Hide" : "Show"}
                  </button>
                </div>
                {showCompleted ? (
                  <ul className="mt-2 space-y-1.5">
                    {completed.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-brand-royal"
                          aria-hidden
                        />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
