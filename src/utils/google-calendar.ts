const DEFAULT_TIME_ZONE = "Asia/Jakarta";
const DEFAULT_DURATION_HOURS = 2;

export type GoogleCalendarEventInput = {
  title: string;
  startDate: string;
  startTime: string;
  endTime?: string | null;
  details?: string | null;
  location?: string | null;
  timeZone?: string;
};

function parseDateParts(
  value: string,
): { year: string; month: string; day: string } | null {
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return { year: match[1], month: match[2], day: match[3] };
}

function parseTimeParts(
  value: string,
): { hours: number; minutes: number; seconds: number } | null {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    Number.isNaN(seconds) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return null;
  }

  return { hours, minutes, seconds };
}

function toCompactDateTime(date: string, time: string): string | null {
  const dateParts = parseDateParts(date);
  const timeParts = parseTimeParts(time);
  if (!dateParts || !timeParts) return null;

  const hh = String(timeParts.hours).padStart(2, "0");
  const mm = String(timeParts.minutes).padStart(2, "0");
  const ss = String(timeParts.seconds).padStart(2, "0");

  return `${dateParts.year}${dateParts.month}${dateParts.day}T${hh}${mm}${ss}`;
}

function addHoursToTime(time: string, hoursToAdd: number): string | null {
  const parts = parseTimeParts(time);
  if (!parts) return null;

  const totalMinutes = parts.hours * 60 + parts.minutes + hoursToAdd * 60;
  const nextHours = Math.floor(totalMinutes / 60) % 24;
  const nextMinutes = totalMinutes % 60;

  return `${String(nextHours).padStart(2, "0")}:${String(nextMinutes).padStart(2, "0")}:${String(parts.seconds).padStart(2, "0")}`;
}

/**
 * Builds a Google Calendar template URL for a single-session event.
 * Times are treated as local in `timeZone` (default Asia/Jakarta / WIB).
 * Returns null when title, start date, or start time cannot be parsed.
 */
export function buildGoogleCalendarUrl(
  input: GoogleCalendarEventInput,
): string | null {
  const title = input.title.trim();
  if (!title) return null;

  const start = toCompactDateTime(input.startDate, input.startTime);
  if (!start) return null;

  const resolvedEndTime =
    input.endTime?.trim() ||
    addHoursToTime(input.startTime, DEFAULT_DURATION_HOURS);
  if (!resolvedEndTime) return null;

  const end = toCompactDateTime(input.startDate, resolvedEndTime);
  if (!end) return null;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${start}/${end}`,
    ctz: input.timeZone?.trim() || DEFAULT_TIME_ZONE,
  });

  const details = input.details?.trim();
  if (details) {
    params.set("details", details);
  }

  const location = input.location?.trim();
  if (location) {
    params.set("location", location);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
