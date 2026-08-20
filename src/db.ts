import Database from "@tauri-apps/plugin-sql";
import type { Settings, TimeEntry } from "./types";

let dbPromise: Promise<Database> | null = null;

export function getDb() {
  if (!dbPromise) dbPromise = Database.load("sqlite:timetracker.db");
  return dbPromise;
}

type SettingsRow = Omit<Settings, "sound_enabled"> & { sound_enabled: number };

export async function fetchSettings(): Promise<Settings> {
  const db = await getDb();
  const rows = await db.select<SettingsRow[]>(
    `SELECT hourly_rate, currency, period_type, period_anchor, custom_period_days, export_fields,
     date_format, sound_enabled FROM settings WHERE id = 1`,
  );
  const row = rows[0];
  return { ...row, sound_enabled: Boolean(row.sound_enabled) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE settings SET hourly_rate = $1, currency = $2, period_type = $3, period_anchor = $4,
     custom_period_days = $5, export_fields = $6, date_format = $7, sound_enabled = $8,
     updated_at = datetime('now') WHERE id = 1`,
    [
      settings.hourly_rate,
      settings.currency,
      settings.period_type,
      settings.period_anchor,
      settings.custom_period_days,
      settings.export_fields,
      settings.date_format,
      settings.sound_enabled ? 1 : 0,
    ],
  );
}

export async function fetchEntriesInRange(start: string, end: string): Promise<TimeEntry[]> {
  const db = await getDb();
  return db.select<TimeEntry[]>(
    "SELECT * FROM time_entries WHERE entry_date >= $1 AND entry_date <= $2 ORDER BY entry_date, id",
    [start, end],
  );
}

export async function fetchAllEntries(): Promise<TimeEntry[]> {
  const db = await getDb();
  return db.select<TimeEntry[]>("SELECT * FROM time_entries ORDER BY entry_date, id");
}

export interface EntryInput {
  entry_date: string;
  start_time: string | null;
  end_time: string | null;
  hours: number;
  description: string;
}

export async function createEntry(entry: EntryInput): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO time_entries (entry_date, start_time, end_time, hours, description)
     VALUES ($1, $2, $3, $4, $5)`,
    [entry.entry_date, entry.start_time, entry.end_time, entry.hours, entry.description],
  );
}

export async function updateEntry(id: number, entry: EntryInput): Promise<void> {
  const db = await getDb();
  await db.execute(
    `UPDATE time_entries SET entry_date = $1, start_time = $2, end_time = $3, hours = $4,
     description = $5, updated_at = datetime('now') WHERE id = $6`,
    [entry.entry_date, entry.start_time, entry.end_time, entry.hours, entry.description, id],
  );
}

export async function deleteEntry(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM time_entries WHERE id = $1", [id]);
}

export async function clearAllEntries(): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM time_entries");
}

export async function restoreEntries(entries: TimeEntry[]): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM time_entries");
  for (const e of entries) {
    await db.execute(
      `INSERT INTO time_entries (entry_date, start_time, end_time, hours, description, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [e.entry_date, e.start_time, e.end_time, e.hours, e.description, e.created_at, e.updated_at],
    );
  }
}
