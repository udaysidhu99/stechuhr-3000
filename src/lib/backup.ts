import type { Settings, TimeEntry } from "../types";

const BACKUP_FORMAT = "stechuhr-3000-backup";
const BACKUP_VERSION = 1;

export interface BackupData {
  format: typeof BACKUP_FORMAT;
  version: number;
  exported_at: string;
  settings: Settings;
  entries: TimeEntry[];
}

export function buildBackupJson(settings: Settings, entries: TimeEntry[]): string {
  const data: BackupData = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exported_at: new Date().toISOString(),
    settings,
    entries,
  };
  return JSON.stringify(data, null, 2);
}

export function parseBackupJson(text: string): BackupData {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  if (typeof data !== "object" || data === null) {
    throw new Error("That file isn't a valid backup.");
  }
  const d = data as Record<string, unknown>;
  if (d.format !== BACKUP_FORMAT) {
    throw new Error("That file doesn't look like a Stechuhr 3000 backup.");
  }
  if (typeof d.settings !== "object" || d.settings === null || !Array.isArray(d.entries)) {
    throw new Error("Backup file is missing settings or entries.");
  }
  return d as unknown as BackupData;
}

export function defaultBackupFilename(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `Stechuhr3000_Backup_${y}-${m}-${d}.json`;
}
