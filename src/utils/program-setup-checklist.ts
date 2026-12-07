import type { Program } from "@/services/programs.service";
import type { ProgramPublicContent } from "@/services/program-public-content.service";
import type { ProgramSession } from "@/services/program-sessions.service";
import { isBootcampProgram } from "@/utils/programs";

export type ProgramSetupChecklistItemId =
  | "summary"
  | "registration_banner"
  | "promo_banner"
  | "alumni_banner"
  | "schedule"
  | "default_price"
  | "promo_prices"
  | "alumni_price"
  | "wa_group_link"
  | "session_count"
  | "session_dates"
  | "registration_ready"
  | "bootcamp_registration_link";

export type ProgramSetupChecklistItem = {
  id: ProgramSetupChecklistItemId;
  label: string;
  ok: boolean;
  detail: string;
  action: "edit_program" | "attendance" | null;
  actionLabel: string;
  /** Optional items are shown but excluded from the completion progress. */
  optional: boolean;
};

type BuildChecklistInput = {
  program: Program | null | undefined;
  sessions: ProgramSession[];
  publicContent?: ProgramPublicContent | null;
};

export type ProgramSetupChecklistProgress = {
  requiredTotal: number;
  requiredDone: number;
  pending: ProgramSetupChecklistItem[];
  completed: ProgramSetupChecklistItem[];
};

function hasMeaningfulHtml(value: string | null | undefined): boolean {
  if (!value?.trim()) {
    return false;
  }
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 0;
}

function hasPositivePrice(value: number | null | undefined): boolean {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function buildProgramSetupChecklist({
  program,
  sessions,
  publicContent,
}: BuildChecklistInput): ProgramSetupChecklistItem[] {
  if (!program) {
    return [];
  }

  const sessionCount = program.session_count ?? 0;
  const hasSessions = sessionCount > 0;
  const relevantSessions =
    hasSessions && sessions.length > 0
      ? sessions.slice(0, sessionCount)
      : sessions;
  const datedSessionCount = relevantSessions
    .slice(0, sessionCount)
    .filter((session) => Boolean(session.session_date?.trim())).length;
  const allDatesSet = hasSessions && datedSessionCount >= sessionCount;

  const hasWaGroup = Boolean(program.wa_group_link?.trim());
  const registrationReady = Boolean(program.public_code?.trim());
  const isWorkshop = program.type === "workshop";
  const isBootcamp = isBootcampProgram(program.type);
  const hasBootcampRegLink = Boolean(
    program.bootcamp_registration_link?.trim(),
  );

  const hasSummary = hasMeaningfulHtml(publicContent?.summary_html);
  const hasRegistrationBanner = Boolean(
    publicContent?.registration_banner_url?.trim(),
  );
  const hasPromoBanner = Boolean(publicContent?.promo_banner_url?.trim());
  const hasAlumniBanner = Boolean(publicContent?.alumni_banner_url?.trim());

  const missingSchedule: string[] = [];
  if (!program.start_date?.trim()) missingSchedule.push("start date");
  if (!program.end_date?.trim()) missingSchedule.push("end date");
  if (!program.start_time?.trim()) missingSchedule.push("start time");
  if (!program.end_time?.trim()) missingSchedule.push("end time");
  const hasFullSchedule = missingSchedule.length === 0;

  const hasDefaultPrice = hasPositivePrice(program.price);
  const hasPromoIndividual = hasPositivePrice(program.promo_individual_price);
  const hasPromoBarengTeman = hasPositivePrice(
    program.promo_bareng_teman_price,
  );
  const hasPromoPrices = hasPromoIndividual && hasPromoBarengTeman;
  const missingPromoPrices: string[] = [];
  if (!hasPromoIndividual) missingPromoPrices.push("Individual");
  if (!hasPromoBarengTeman) missingPromoPrices.push("Bareng Teman");
  const hasAlumniPrice = hasPositivePrice(program.alumni_price);

  const items: ProgramSetupChecklistItem[] = [
    {
      id: "summary",
      label: "Program benefit / summary",
      ok: hasSummary,
      detail: hasSummary
        ? "Configured for the public registration page"
        : "Add benefits or highlights shown under the program title",
      action: hasSummary ? null : "edit_program",
      actionLabel: "Add summary",
      optional: false,
    },
    {
      id: "registration_banner",
      label: "Registration banner",
      ok: hasRegistrationBanner,
      detail: hasRegistrationBanner
        ? "Configured"
        : "Upload the banner shown on the public registration page",
      action: hasRegistrationBanner ? null : "edit_program",
      actionLabel: "Upload",
      optional: false,
    },
  ];

  if (isWorkshop || isBootcamp) {
    items.push({
      id: "promo_banner",
      label: "Promo banner",
      ok: hasPromoBanner,
      detail: hasPromoBanner
        ? isWorkshop
          ? "Configured for workshop check-in"
          : "Configured for workshop-promo registration"
        : isWorkshop
          ? "Upload the banner shown on workshop secure-seat promo"
          : "Upload the banner shown on workshop-promo registration",
      action: hasPromoBanner ? null : "edit_program",
      actionLabel: "Upload",
      optional: false,
    });
  }

  items.push(
    {
      id: "schedule",
      label: "Schedule (dates & times)",
      ok: hasFullSchedule,
      detail: hasFullSchedule
        ? "Start/end date and time are set"
        : `Missing ${missingSchedule.join(", ")}`,
      action: hasFullSchedule ? null : "edit_program",
      actionLabel: "Set schedule",
      optional: false,
    },
    {
      id: "default_price",
      label: "Default price",
      ok: hasDefaultPrice,
      detail: hasDefaultPrice
        ? "Configured"
        : "Set the default program price",
      action: hasDefaultPrice ? null : "edit_program",
      actionLabel: "Set price",
      optional: false,
    },
  );

  if (isBootcamp) {
    items.push(
      {
        id: "promo_prices",
        label: "Workshop promo prices",
        ok: hasPromoPrices,
        detail: hasPromoPrices
          ? "Individual and Bareng Teman are set"
          : `Missing ${missingPromoPrices.join(" & ")}`,
        action: hasPromoPrices ? null : "edit_program",
        actionLabel: "Set prices",
        optional: false,
      },
      {
        id: "alumni_price",
        label: "Alumni price",
        ok: hasAlumniPrice,
        detail: hasAlumniPrice
          ? "Configured for the alumni promo link"
          : "Without it, the alumni link uses the Early Bird price",
        action: hasAlumniPrice ? null : "edit_program",
        actionLabel: "Set price",
        optional: true,
      },
      {
        id: "alumni_banner",
        label: "Alumni banner",
        ok: hasAlumniBanner,
        detail: hasAlumniBanner
          ? "Configured for the alumni promo link"
          : "Shown when alumni open the alumni promo link",
        action: hasAlumniBanner ? null : "edit_program",
        actionLabel: "Upload",
        optional: true,
      },
    );
  }

  items.push(
    {
      id: "wa_group_link",
      label: "WhatsApp group link",
      ok: hasWaGroup,
      detail: hasWaGroup
        ? "Configured"
        : "Participants won’t get a WA invite after registration",
      action: hasWaGroup ? null : "edit_program",
      actionLabel: "Add link",
      optional: false,
    },
    {
      id: "session_count",
      label: "Session count",
      ok: hasSessions,
      detail: hasSessions
        ? `${sessionCount} session${sessionCount === 1 ? "" : "s"}`
        : "Set session count so attendance can be tracked",
      action: hasSessions ? null : "edit_program",
      actionLabel: "Set sessions",
      optional: false,
    },
    {
      id: "session_dates",
      label: "Session dates",
      ok: allDatesSet,
      detail: !hasSessions
        ? "Set session count first"
        : allDatesSet
          ? "All session dates are set"
          : `${sessionCount - datedSessionCount} of ${sessionCount} sessions have no date yet`,
      action: !hasSessions || allDatesSet ? null : "attendance",
      actionLabel: "Set dates",
      optional: false,
    },
    {
      id: "registration_ready",
      label: "Registration link",
      ok: registrationReady,
      detail: registrationReady
        ? "Public registration link is ready"
        : "Public code missing — recreate or edit the program",
      action: registrationReady ? null : "edit_program",
      actionLabel: "Edit program",
      optional: false,
    },
  );

  if (isWorkshop) {
    items.push({
      id: "bootcamp_registration_link",
      label: "Bootcamp registration link",
      ok: hasBootcampRegLink,
      detail: hasBootcampRegLink
        ? "Configured for secure-seat follow-up"
        : "Recommended for workshop secure-seat Yes follow-up",
      action: hasBootcampRegLink ? null : "edit_program",
      actionLabel: "Add link",
      optional: false,
    });
  }

  return items;
}

/** Required pending items first, then optional ones; completed items kept separately. */
export function summarizeProgramSetupChecklist(
  items: ProgramSetupChecklistItem[],
): ProgramSetupChecklistProgress {
  const required = items.filter((item) => !item.optional);

  return {
    requiredTotal: required.length,
    requiredDone: required.filter((item) => item.ok).length,
    pending: [
      ...items.filter((item) => !item.ok && !item.optional),
      ...items.filter((item) => !item.ok && item.optional),
    ],
    completed: items.filter((item) => item.ok),
  };
}
