import type { DateFormat, PeriodRange, Settings } from "../types";

function toUtc(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(dateStr: string, n: number): string {
  return fromUtc(toUtc(dateStr) + n * DAY_MS);
}

export function daysBetween(fromStr: string, toStr: string): number {
  return Math.round((toUtc(toStr) - toUtc(fromStr)) / DAY_MS);
}

export function isoDay(dateStr: string): number {
  return Number(dateStr.split("-")[2]);
}

export function isoYearMonth(dateStr: string): [number, number] {
  const [y, m] = dateStr.split("-").map(Number);
  return [y, m];
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function clampToMonth(year: number, month: number, day: number): string {
  const clamped = Math.min(day, daysInMonth(year, month));
  return `${year}-${String(month).padStart(2, "0")}-${String(clamped).padStart(2, "0")}`;
}

export function shiftMonth(year: number, month: number, delta: number): [number, number] {
  const total = year * 12 + (month - 1) + delta;
  return [Math.floor(total / 12), (total % 12) + 1];
}

export function monthRange(year: number, month: number): PeriodRange {
  const mm = String(month).padStart(2, "0");
  const start = `${year}-${mm}-01`;
  const end = `${year}-${mm}-${String(daysInMonth(year, month)).padStart(2, "0")}`;
  return { start, end };
}

function periodLengthDays(settings: Settings): number {
  if (settings.period_type === "weekly") return 7;
  if (settings.period_type === "biweekly") return 14;
  return settings.custom_period_days;
}

function monthlyPeriodContaining(date: string, anchor: string): PeriodRange {
  const startDay = isoDay(anchor);
  let [y, m] = isoYearMonth(date);
  let start = clampToMonth(y, m, startDay);
  if (start > date) {
    [y, m] = shiftMonth(y, m, -1);
    start = clampToMonth(y, m, startDay);
  }
  const [ny, nm] = shiftMonth(y, m, 1);
  const nextStart = clampToMonth(ny, nm, startDay);
  return { start, end: addDays(nextStart, -1) };
}

export function periodContaining(date: string, settings: Settings): PeriodRange {
  if (settings.period_type === "monthly") {
    return monthlyPeriodContaining(date, settings.period_anchor);
  }
  const lengthDays = periodLengthDays(settings);
  const offset = daysBetween(settings.period_anchor, date);
  const periodIndex = Math.floor(offset / lengthDays);
  const start = addDays(settings.period_anchor, periodIndex * lengthDays);
  const end = addDays(start, lengthDays - 1);
  return { start, end };
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatMonthLabel(year: number, month: number): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function formatDate(isoDate: string, format: DateFormat): string {
  const [y, m, d] = isoDate.split("-");
  switch (format) {
    case "american":
      return `${m}/${d}/${y}`;
    case "british":
      return `${d}/${m}/${y}`;
    case "german":
      return `${d}.${m}.${y}`;
  }
}

export function formatPeriodLabel(range: PeriodRange): string {
  const fmt = (d: string) => {
    const [y, m, day] = d.split("-");
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(day)));
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  };
  return `${fmt(range.start)} – ${fmt(range.end)}`;
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
