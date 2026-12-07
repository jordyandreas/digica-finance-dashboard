"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { StatusBadge } from "@/components/atoms/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { PROGRAM_PRICE_TONE_CLASSES } from "@/constants/registration-offers";
import { formatCurrency } from "@/utils/currency";
import { resolveRegistrationLink } from "@/utils/program-public";
import {
  resolvePublicAppOrigin,
  resolvePublicIdentifier,
} from "@/utils/program-public-link";
import {
  formatProgramShortDateRange,
  formatProgramShortTimeRange,
  formatProgramType,
  formatScheduleDays,
  hasDefaultPriceDiscount,
  isBootcampProgram,
} from "@/utils/programs";
import { appendRegistrationSource } from "@/utils/registration-source-url";
import { ParticipantLinkRow } from "./participant-link-row";
import { useProgram } from "../_hooks/useProgram";
import { useProgramParticipantCounts } from "../_hooks/use-program-participant-counts";

type ProgramOverviewProps = {
  programId: string;
};

const subscribeToNothing = () => () => undefined;

function getClientOrigin() {
  return resolvePublicAppOrigin(window.location.origin);
}

function getServerOrigin() {
  return resolvePublicAppOrigin();
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2.5 text-sm font-medium text-muted-foreground">
      {children}
    </p>
  );
}

function FactTile({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-brand-surface px-3 py-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm font-medium text-foreground">
        {children}
      </div>
    </div>
  );
}

function PriceTile({
  label,
  price,
  strikePrice,
  toneClassName,
}: {
  label: string;
  price: number | null | undefined;
  strikePrice?: number | null;
  toneClassName: string;
}) {
  const hasPrice = price != null && price > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-lg border border-border/60 px-3 py-2.5",
        !hasPrice && "border-dashed",
      )}
    >
      <p className={cn("text-xs font-medium", toneClassName)}>{label}</p>
      {strikePrice != null ? (
        <p className="text-xs tabular-nums text-muted-foreground line-through">
          {formatCurrency(strikePrice)}
        </p>
      ) : null}
      {hasPrice ? (
        <p className={cn("text-base font-semibold tabular-nums", toneClassName)}>
          {formatCurrency(price)}
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">Not set</p>
      )}
    </div>
  );
}

export function ProgramOverview({ programId }: ProgramOverviewProps) {
  const { data: program } = useProgram(programId);
  const { data: counts } = useProgramParticipantCounts(programId);
  const origin = useSyncExternalStore(
    subscribeToNothing,
    getClientOrigin,
    getServerOrigin,
  );

  const registrationUrl = resolveRegistrationLink(
    program?.registration_link,
    origin,
    program?.public_code
      ? {
          public_code: program.public_code,
          public_slug: program.public_slug,
        }
      : null,
  );

  const registrationFallback = program?.public_code
    ? `/r/${resolvePublicIdentifier({
        public_code: program.public_code,
        public_slug: program.public_slug,
      })}`
    : `/registration/${programId}`;

  const isBootcamp = isBootcampProgram(program?.type);
  const sourceLink = (source: "workshop_promo" | "alumni") => ({
    url: registrationUrl ? appendRegistrationSource(registrationUrl, source) : "",
    fallback: appendRegistrationSource(registrationFallback, source),
  });
  const workshopPromoLink = sourceLink("workshop_promo");
  const alumniLink = sourceLink("alumni");

  const waGroupUrl = program?.wa_group_link?.trim() ?? "";
  const scheduleDaysLabel = formatScheduleDays(program?.schedule_days, {
    short: true,
  });
  const timeRange = formatProgramShortTimeRange(
    program?.start_time ?? null,
    program?.end_time ?? null,
  );
  const timeLabel = timeRange === "—" ? null : `${timeRange} WIB`;
  const sessionCount = program?.session_count ?? 0;
  const seatTarget =
    program?.seat_target != null && program.seat_target > 0
      ? program.seat_target
      : null;
  const totalParticipants = counts?.total ?? 0;
  const seatPercent = seatTarget
    ? Math.min(100, Math.round((totalParticipants / seatTarget) * 100))
    : 0;
  const strikeDefaultPrice = hasDefaultPriceDiscount(
    program?.price,
    program?.default_price,
  )
    ? program?.default_price
    : null;

  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl font-semibold leading-none tracking-tight">
          Overview
        </CardTitle>
        {program ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="rounded-full border-transparent bg-brand-pale px-3 py-1 text-xs font-medium capitalize text-brand-royal hover:bg-brand-pale">
              {formatProgramType(program.type)}
            </Badge>
            {program.batch != null ? (
              <Badge className="rounded-full border-transparent bg-brand-pale px-3 py-1 text-xs font-medium text-brand-royal hover:bg-brand-pale">
                Batch {program.batch}
              </Badge>
            ) : null}
            <StatusBadge status={program.status} />
          </div>
        ) : null}
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <SectionTitle>Schedule &amp; capacity</SectionTitle>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <FactTile label="Date">
                  <span className="tabular-nums">
                    {formatProgramShortDateRange(
                      program?.start_date ?? null,
                      program?.end_date ?? null,
                    )}
                  </span>
                </FactTile>
                <FactTile label="Schedule">
                  {scheduleDaysLabel ?? (timeLabel ? null : "—")}
                  {timeLabel ? (
                    <span
                      className={cn(
                        "block tabular-nums",
                        scheduleDaysLabel &&
                          "text-xs font-normal text-muted-foreground",
                      )}
                    >
                      {timeLabel}
                    </span>
                  ) : null}
                </FactTile>
                <FactTile label="Sessions">
                  <span className="tabular-nums">
                    {sessionCount > 0 ? sessionCount : "—"}
                  </span>
                </FactTile>
                <FactTile label={seatTarget ? "Seats filled" : "Participants"}>
                  <span className="tabular-nums">
                    {seatTarget
                      ? `${totalParticipants} / ${seatTarget}`
                      : totalParticipants}
                  </span>
                  {seatTarget ? (
                    <div
                      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-pale"
                      role="progressbar"
                      aria-label="Seats filled"
                      aria-valuemin={0}
                      aria-valuemax={seatTarget}
                      aria-valuenow={totalParticipants}
                    >
                      <div
                        className="h-full rounded-full bg-brand-royal"
                        style={{ width: `${seatPercent}%` }}
                      />
                    </div>
                  ) : null}
                </FactTile>
              </div>
            </div>

            <div>
              <SectionTitle>Price</SectionTitle>
              <div
                className={cn(
                  "grid gap-2.5",
                  isBootcamp ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2",
                )}
              >
                <PriceTile
                  label="Early Bird"
                  price={program?.price}
                  strikePrice={strikeDefaultPrice}
                  toneClassName={PROGRAM_PRICE_TONE_CLASSES.default}
                />
                {isBootcamp ? (
                  <>
                    <PriceTile
                      label="Individual"
                      price={program?.promo_individual_price}
                      toneClassName={PROGRAM_PRICE_TONE_CLASSES.individual}
                    />
                    <PriceTile
                      label="Bareng teman"
                      price={program?.promo_bareng_teman_price}
                      toneClassName={PROGRAM_PRICE_TONE_CLASSES.bareng_teman}
                    />
                    <PriceTile
                      label="Alumni"
                      price={program?.alumni_price}
                      toneClassName={PROGRAM_PRICE_TONE_CLASSES.alumni}
                    />
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div>
            <SectionTitle>Share links</SectionTitle>
            <div className="divide-y divide-border/60 overflow-hidden rounded-lg border border-border/60">
              <ParticipantLinkRow
                variant="inline"
                label="Registration"
                url={registrationUrl}
                fallback={registrationFallback}
                successMessage="Registration link copied to clipboard"
              />
              {isBootcamp ? (
                <>
                  <ParticipantLinkRow
                    variant="inline"
                    label="Workshop promo"
                    url={workshopPromoLink.url}
                    fallback={workshopPromoLink.fallback}
                    successMessage="Promo registration link copied to clipboard"
                  />
                  <ParticipantLinkRow
                    variant="inline"
                    label="Alumni promo"
                    url={alumniLink.url}
                    fallback={alumniLink.fallback}
                    successMessage="Alumni registration link copied to clipboard"
                  />
                </>
              ) : null}
              <ParticipantLinkRow
                variant="inline"
                label="WhatsApp group"
                url={waGroupUrl}
                emptyLabel="Not configured"
                successMessage="WhatsApp group link copied to clipboard"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
