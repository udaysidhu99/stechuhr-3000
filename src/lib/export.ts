import type { PeriodRange, Settings, TimeEntry } from "../types";
import { formatCurrency, formatHours } from "./hours";
import { formatDate, formatPeriodLabel } from "./period";

export type ExportField = "date" | "time" | "hours" | "description";

export const EXPORT_FIELD_OPTIONS: { key: ExportField; label: string }[] = [
  { key: "date", label: "Date" },
  { key: "time", label: "Start / End Time" },
  { key: "hours", label: "Hours" },
  { key: "description", label: "Description" },
];

export const DEFAULT_EXPORT_FIELDS: ExportField[] = ["date", "time", "hours", "description"];

export function parseExportFields(stored: string | undefined | null): ExportField[] {
  if (!stored) return DEFAULT_EXPORT_FIELDS;
  const valid = new Set(EXPORT_FIELD_OPTIONS.map((o) => o.key));
  const fields = stored.split(",").filter((f): f is ExportField => valid.has(f as ExportField));
  return fields.length > 0 ? fields : DEFAULT_EXPORT_FIELDS;
}

export function serializeExportFields(fields: ExportField[]): string {
  return fields.join(",");
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function fieldLabel(field: ExportField): string {
  return EXPORT_FIELD_OPTIONS.find((o) => o.key === field)!.label;
}

function fieldValue(entry: TimeEntry, field: ExportField, settings: Settings): string {
  switch (field) {
    case "date":
      return formatDate(entry.entry_date, settings.date_format);
    case "time":
      return entry.start_time && entry.end_time ? `${entry.start_time}-${entry.end_time}` : "";
    case "hours":
      return formatHours(entry.hours);
    case "description":
      return entry.description;
  }
}

export function buildCsv(entries: TimeEntry[], _range: PeriodRange, settings: Settings, fields: ExportField[]): string {
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const grossPayout = totalHours * settings.hourly_rate;

  const rows = [
    fields.map(fieldLabel),
    ...entries.map((e) => fields.map((f) => fieldValue(e, f, settings))),
    [],
    ["Total Hours", formatHours(totalHours)],
    ["Hourly Rate", formatCurrency(settings.hourly_rate, settings.currency)],
    ["Gross Payout", formatCurrency(grossPayout, settings.currency)],
  ];

  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

export function buildText(
  entries: TimeEntry[],
  range: PeriodRange,
  settings: Settings,
  fields: ExportField[],
): string {
  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const grossPayout = totalHours * settings.hourly_rate;

  const lines: string[] = [];
  lines.push(`Time Report: ${formatPeriodLabel(range)}`);
  lines.push("=".repeat(50));
  lines.push("");

  if (entries.length === 0) {
    lines.push("No entries logged for this period.");
  } else {
    for (const e of entries) {
      const headParts: string[] = [];
      if (fields.includes("date")) headParts.push(formatDate(e.entry_date, settings.date_format));
      if (fields.includes("hours")) headParts.push(`${formatHours(e.hours)}h`);
      if (fields.includes("time") && e.start_time && e.end_time) {
        headParts.push(`(${e.start_time}–${e.end_time})`);
      }
      if (headParts.length > 0) lines.push(headParts.join("  "));
      if (fields.includes("description") && e.description) lines.push(`  ${e.description}`);
      lines.push("");
    }
  }

  lines.push("-".repeat(50));
  lines.push(`Total Hours:   ${formatHours(totalHours)}`);
  lines.push(`Hourly Rate:   ${formatCurrency(settings.hourly_rate, settings.currency)}`);
  lines.push(`Gross Payout:  ${formatCurrency(grossPayout, settings.currency)}`);

  return lines.join("\n");
}

export function defaultExportFilename(range: PeriodRange, extension: string): string {
  return `TimeReport_${range.start}_to_${range.end}.${extension}`;
}
