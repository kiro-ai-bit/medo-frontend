import type { RecurrenceDto } from "@kiro-ai-bit/contracts";

export type RecurrenceKind = "once" | "weekly" | "monthly" | "yearly";

export interface RecurrenceInput {
  kind: RecurrenceKind;
  /** ISO dates (yyyy-mm-dd) for kind=once → date-list recurrence. */
  dates?: string[];
  interval?: number; // >=1, default 1
  /** Weekdays for weekly: MO..SU subset. */
  byDay?: string[];
}

const BYDAY_ORDER = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

/** Build the contract RecurrenceDto from guided-builder input. */
export function buildRecurrence(input: RecurrenceInput): RecurrenceDto {
  if (input.kind === "once") {
    const dates = [...new Set(input.dates ?? [])].sort();
    if (dates.length === 0) throw new Error("At least one date is required");
    return { kind: "date-list", dates };
  }
  const freq = input.kind.toUpperCase();
  const interval = Math.max(1, Math.floor(input.interval ?? 1));
  const parts = [`FREQ=${freq}`];
  if (interval > 1) parts.push(`INTERVAL=${interval}`);
  if (input.kind === "weekly" && input.byDay?.length) {
    const ordered = BYDAY_ORDER.filter((d) => input.byDay!.includes(d));
    if (ordered.length) parts.push(`BYDAY=${ordered.join(",")}`);
  }
  return { kind: "rrule", rrule: parts.join(";") };
}

/** Human preview of the recurrence for the builder UI. */
export function describeRecurrence(input: RecurrenceInput): string {
  if (input.kind === "once") {
    const n = new Set(input.dates ?? []).size;
    return n === 1 ? "Once on 1 selected date" : `Once on ${n} selected dates`;
  }
  const interval = Math.max(1, Math.floor(input.interval ?? 1));
  const every = interval === 1 ? "Every" : `Every ${interval}`;
  if (input.kind === "weekly") {
    const days = (input.byDay ?? []).length
      ? ` on ${input.byDay!.join(", ")}`
      : "";
    const weeks = interval === 1 ? "week" : "weeks";
    return `${every} ${weeks}${days}`;
  }
  const unit = input.kind === "monthly" ? "month" : "year";
  const noun = interval === 1 ? unit : `${unit}s`;
  return interval === 1 ? `Every ${noun}` : `${every} ${noun}`;
}

const WEEKDAY_NAMES: Record<string, string> = {
  MO: "Monday",
  TU: "Tuesday",
  WE: "Wednesday",
  TH: "Thursday",
  FR: "Friday",
  SA: "Saturday",
  SU: "Sunday",
};

function joinEnglish(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function longDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export interface ScheduleSentenceInput extends RecurrenceInput {
  doseTimes: string[];
  startDate?: string;
  endDate?: string;
  /** Injectable for tests; defaults to today (UTC). */
  today?: string;
}

/**
 * Plain-English summary of the whole schedule for novice users, e.g.
 * "Take it every Tuesday, Wednesday and Thursday at 08:00 until 30 December 2026."
 */
export function describeScheduleSentence(input: ScheduleSentenceInput): string {
  const raw = input.interval ?? 1;
  const interval = Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
  let freq: string;
  if (input.kind === "once") {
    const dates = [...new Set(input.dates ?? [])].sort();
    freq = `on ${joinEnglish(dates.map(longDate))}`;
  } else if (input.kind === "weekly") {
    const dayNames = BYDAY_ORDER.filter((d) => input.byDay!.includes(d)).map(
      (d) => WEEKDAY_NAMES[d],
    );
    const onDays = dayNames.length ? ` on ${joinEnglish(dayNames)}` : "";
    freq =
      interval === 1
        ? `every week${onDays}`
        : `every ${interval} weeks${onDays}`;
  } else {
    const unit = input.kind === "monthly" ? "month" : "year";
    freq = interval === 1 ? `every ${unit}` : `every ${interval} ${unit}s`;
  }

  const times = joinEnglish(input.doseTimes.filter(Boolean));
  const timePart = times ? ` at ${times}` : "";

  const today = input.today ?? new Date().toISOString().slice(0, 10);
  const startPart =
    input.startDate && input.startDate !== today
      ? `, starting ${longDate(input.startDate)}`
      : "";
  const endPart = input.endDate
    ? `, until ${longDate(input.endDate)}`
    : ", with no end date";

  return `Take it ${freq}${timePart}${startPart}${endPart}.`;
}

/** Default schedule timezone = browser IANA tz. */
export function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
