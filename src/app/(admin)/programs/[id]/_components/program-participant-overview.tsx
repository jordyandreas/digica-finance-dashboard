"use client";

import { useState, type ReactNode } from "react";
import { Copy, Phone } from "lucide-react";
import { toast } from "sonner";
import { InfoPopover } from "@/components/molecules/info-popover";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PROGRAM_PRICE_TONE_CLASSES } from "@/constants/registration-offers";
import { cn } from "@/lib/utils";
import type { Participant } from "@/services/participants.service";
import { isBootcampProgram } from "@/utils/programs";
import { toTitleCase } from "@/utils/string";
import { useProgram } from "../_hooks/useProgram";
import { useProgramParticipantCounts } from "../_hooks/use-program-participant-counts";
import { useParticipants } from "../participants/_hooks/use-participants";

type ProgramParticipantOverviewProps = {
  programId: string;
  className?: string;
};

type OverviewStat = {
  title: string;
  value: number;
  dotClassName: string;
  /** Total registrations (all statuses). Info icon shows when total > value. */
  totalValue?: number;
};

const PENDING_PREVIEW_LIMIT = 3;

const SOURCE_DOT_CLASSES = {
  default: "bg-brand-royal",
  individual: "bg-indigo-700",
  bareng_teman: "bg-fuchsia-700",
  alumni: "bg-emerald-700",
} as const satisfies Record<keyof typeof PROGRAM_PRICE_TONE_CLASSES, string>;

async function copyPhone(phone: string) {
  try {
    await navigator.clipboard.writeText(phone);
    toast.success("Phone copied to clipboard");
  } catch (error) {
    console.error("Failed to copy phone:", error);
    toast.error("Failed to copy phone");
  }
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-sm font-medium text-muted-foreground">{children}</p>
  );
}

function OverviewStatCell({
  title,
  value,
  dotClassName,
  totalValue,
}: OverviewStat) {
  const showTotalInfo =
    typeof totalValue === "number" && totalValue > value;

  return (
    <div>
      <p className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full", dotClassName)}
          aria-hidden
        />
        <span>{title}</span>
        {showTotalInfo ? (
          <InfoPopover
            title={title}
            triggerLabel={`Show total ${title} registrations`}
            contentClassName="w-56"
          >
            <p className="px-1 py-0.5 text-sm text-muted-foreground">
              Total registration:{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {totalValue}
              </span>
            </p>
          </InfoPopover>
        ) : null}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  );
}

function OverviewStatsGrid({
  stats,
  isLoading,
}: {
  stats: OverviewStat[];
  isLoading: boolean;
}) {
  const columnsClassName =
    stats.length >= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3";

  if (isLoading) {
    return (
      <div className={cn("grid gap-4", columnsClassName)}>
        {stats.map((stat) => (
          <div key={`overview-skeleton-${stat.title}`} className="space-y-2">
            <div className="h-4 w-20 animate-pulse rounded bg-muted" />
            <div className="h-8 w-12 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("grid gap-4", columnsClassName)}>
      {stats.map((stat) => (
        <OverviewStatCell key={stat.title} {...stat} />
      ))}
    </div>
  );
}

function PendingParticipantRow({ participant }: { participant: Participant }) {
  const name = toTitleCase(participant.name) || "Unnamed participant";
  const phone = participant.phone?.trim() || null;

  return (
    <li className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
      <span className="min-w-0 truncate font-medium">{name}</span>
      {phone ? (
        <span className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
            {phone}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 px-2.5 text-xs"
            onClick={() => copyPhone(phone)}
            aria-label={`Copy phone number of ${name}`}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </Button>
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">No phone number</span>
      )}
    </li>
  );
}

function PendingParticipantsDialog({
  open,
  onOpenChange,
  participants,
  isLoading,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participants: Participant[];
  isLoading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,100dvh)] w-[calc(100%-2rem)] flex-col gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pending Participants</DialogTitle>
          <DialogDescription>
            Participants who still have pending payment status.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={`pending-skeleton-${index}`}
                  className="h-14 animate-pulse rounded-md bg-muted"
                />
              ))}
            </div>
          ) : participants.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pending participants.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {participants.map((participant) => {
                const name =
                  toTitleCase(participant.name) || "Unnamed participant";
                const phone = participant.phone?.trim() || null;

                return (
                  <li
                    key={participant.id}
                    className="flex flex-col gap-0.5 rounded-md border border-border bg-muted/30 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p className="text-sm font-medium">{name}</p>
                    {phone ? (
                      <button
                        type="button"
                        onClick={() => copyPhone(phone)}
                        className="group inline-flex max-w-full items-center gap-1.5 text-left text-sm text-foreground transition-colors hover:text-brand-royal"
                        title="Copy phone"
                      >
                        <Phone
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                        <span className="tabular-nums">{phone}</span>
                        <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-70 transition-opacity group-hover:opacity-100" />
                        <span className="sr-only">Copy phone number</span>
                      </button>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No phone number
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ProgramParticipantOverview({
  programId,
  className,
}: ProgramParticipantOverviewProps) {
  const [isPendingDialogOpen, setIsPendingDialogOpen] = useState(false);
  const { data: program, isLoading: isProgramLoading } = useProgram(programId);
  const {
    data: counts,
    error,
    isLoading: isCountsLoading,
  } = useProgramParticipantCounts(programId);
  const {
    data: participants = [],
    isLoading: isParticipantsLoading,
  } = useParticipants(programId);

  const pendingParticipants = participants
    .filter((participant) => participant.payment_status === "pending")
    .slice()
    .sort((a, b) =>
      (a.name || "").localeCompare(b.name || "", undefined, {
        sensitivity: "base",
      }),
    );

  const isLoading = isProgramLoading || isCountsLoading;
  const isBootcamp = isBootcampProgram(program?.type);
  const isWorkshop = program?.type === "workshop";

  if (!isLoading && !isBootcamp && !isWorkshop) {
    return null;
  }

  const paymentStats: OverviewStat[] = [
    {
      title: "Paid",
      value: counts?.paid ?? 0,
      dotClassName: "bg-emerald-600",
    },
    {
      title: "On progress",
      value: counts?.on_progress ?? 0,
      dotClassName: "bg-sky-600",
    },
    {
      title: "Pending",
      value: counts?.pending ?? 0,
      dotClassName: "bg-amber-500",
    },
  ];

  const sourceStats: OverviewStat[] = [
    {
      title: "Social",
      value: counts?.social_committed ?? 0,
      totalValue: counts?.social ?? 0,
      dotClassName: SOURCE_DOT_CLASSES.default,
    },
    {
      title: "Individual",
      value: counts?.workshop_individual_committed ?? 0,
      totalValue: counts?.workshop_individual ?? 0,
      dotClassName: SOURCE_DOT_CLASSES.individual,
    },
    {
      title: "Bareng teman",
      value: counts?.workshop_bareng_teman_committed ?? 0,
      totalValue: counts?.workshop_bareng_teman ?? 0,
      dotClassName: SOURCE_DOT_CLASSES.bareng_teman,
    },
    {
      title: "Alumni",
      value: counts?.alumni_committed ?? 0,
      totalValue: counts?.alumni ?? 0,
      dotClassName: SOURCE_DOT_CLASSES.alumni,
    },
  ];

  const totalPaid =
    (counts?.paid ?? 0) + (counts?.on_progress ?? 0);

  const secureSeatStats: OverviewStat[] = [
    {
      title: "Yes",
      value: counts?.secure_seat_yes ?? 0,
      dotClassName: "bg-emerald-600",
    },
    {
      title: "Undecided",
      value: counts?.secure_seat_undecided ?? 0,
      dotClassName: "bg-amber-500",
    },
    {
      title: "No",
      value: counts?.secure_seat_no ?? 0,
      dotClassName: "bg-rose-600",
    },
  ];

  const showWorkshopLayout = Boolean(isWorkshop);
  const cardTitle = isWorkshop ? "Secure Seat Overview" : "Students Overview";
  const pendingPreview = pendingParticipants.slice(0, PENDING_PREVIEW_LIMIT);

  return (
    <div className={cn("w-full space-y-3", className)}>
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          <p className="font-medium">Error loading student overview</p>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      )}

      <Card className="h-full">
        <CardHeader>
          <div className="flex items-baseline justify-between gap-2">
            <CardTitle className="text-xl font-semibold leading-none tracking-tight">
              {cardTitle}
            </CardTitle>
            {!isLoading ? (
              <span className="flex flex-wrap items-baseline justify-end gap-x-3 gap-y-0.5 text-sm tabular-nums text-muted-foreground">
                <span>
                  {counts?.total ?? 0} participant
                  {(counts?.total ?? 0) === 1 ? "" : "s"}
                </span>
                {!showWorkshopLayout ? (
                  <span className="font-bold text-foreground">
                    Total Paid: {totalPaid}
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {showWorkshopLayout ? (
            <div>
              <SectionTitle>Secure seat interest</SectionTitle>
              <OverviewStatsGrid stats={secureSeatStats} isLoading={isLoading} />
            </div>
          ) : (
            <div className="divide-y divide-border/60 [&>*]:py-5 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
              <div>
                <SectionTitle>Payment</SectionTitle>
                <OverviewStatsGrid stats={paymentStats} isLoading={isLoading} />
              </div>
              <div>
                <SectionTitle>Registration source</SectionTitle>
                <OverviewStatsGrid stats={sourceStats} isLoading={isLoading} />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Pending payment
                  </p>
                  {pendingParticipants.length > 0 ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto px-0 text-xs text-brand-royal"
                      onClick={() => setIsPendingDialogOpen(true)}
                    >
                      View all ({pendingParticipants.length})
                    </Button>
                  ) : null}
                </div>
                {isParticipantsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 2 }).map((_, index) => (
                      <div
                        key={`pending-preview-skeleton-${index}`}
                        className="h-10 animate-pulse rounded-md bg-muted"
                      />
                    ))}
                  </div>
                ) : pendingPreview.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No participants with pending payment.
                  </p>
                ) : (
                  <ul className="divide-y divide-border/60 rounded-lg border border-border/60">
                    {pendingPreview.map((participant) => (
                      <PendingParticipantRow
                        key={participant.id}
                        participant={participant}
                      />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {!showWorkshopLayout && (
        <PendingParticipantsDialog
          open={isPendingDialogOpen}
          onOpenChange={setIsPendingDialogOpen}
          participants={pendingParticipants}
          isLoading={isParticipantsLoading}
        />
      )}
    </div>
  );
}
