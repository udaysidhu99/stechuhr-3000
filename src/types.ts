export interface TimeEntry {
  id: number;
  entry_date: string;
  start_time: string | null;
  end_time: string | null;
  hours: number;
  description: string;
  created_at: string;
  updated_at: string;
}

export type PeriodType = "weekly" | "biweekly" | "monthly" | "custom";

export type DateFormat = "american" | "british" | "german";

export interface Settings {
  hourly_rate: number;
  currency: string;
  period_type: PeriodType;
  period_anchor: string;
  custom_period_days: number;
  export_fields: string;
  date_format: DateFormat;
  sound_enabled: boolean;
}

export interface PeriodRange {
  start: string;
  end: string;
}
