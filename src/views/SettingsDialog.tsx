import { useState, type FormEvent } from "react";
import { save, open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { Modal } from "../components/retro/Modal";
import { Button } from "../components/retro/Button";
import { ConfirmDialog } from "../components/retro/ConfirmDialog";
import { Field, NumberInput, Select, TextInput, DateInput } from "../components/retro/Inputs";
import { saveSettings, clearAllEntries, fetchAllEntries, restoreEntries } from "../db";
import { formatDate, todayIso } from "../lib/period";
import { buildBackupJson, parseBackupJson, defaultBackupFilename, type BackupData } from "../lib/backup";
import { playChime } from "../lib/sound";
import type { DateFormat, PeriodType, Settings } from "../types";

const TODAY = todayIso();

interface SettingsDialogProps {
  settings: Settings;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onDataChanged: () => void;
}

export function SettingsDialog({ settings, onClose, onSaved, onDataChanged }: SettingsDialogProps) {
  const [hourlyRate, setHourlyRate] = useState(String(settings.hourly_rate));
  const [currency, setCurrency] = useState(settings.currency);
  const [dateFormat, setDateFormat] = useState<DateFormat>(settings.date_format);
  const [soundEnabled, setSoundEnabled] = useState(settings.sound_enabled);
  const [periodType, setPeriodType] = useState<PeriodType>(settings.period_type);
  const [periodAnchor, setPeriodAnchor] = useState(settings.period_anchor);
  const [customPeriodDays, setCustomPeriodDays] = useState(String(settings.custom_period_days));
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<BackupData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await saveSettings({
        hourly_rate: Number(hourlyRate) || 0,
        currency: currency || "USD",
        period_type: periodType,
        period_anchor: periodAnchor,
        custom_period_days: Number(customPeriodDays) || 14,
        export_fields: settings.export_fields,
        date_format: dateFormat,
        sound_enabled: soundEnabled,
      });
      playChime();
      await onSaved();
      onClose();
    } catch (err) {
      setError(`Failed to save: ${err}`);
    } finally {
      setSaving(false);
    }
  }

  async function performClearData() {
    setError(null);
    setClearing(true);
    try {
      await clearAllEntries();
      setShowClearConfirm(false);
      onDataChanged();
    } catch (err) {
      setError(`Failed to clear data: ${err}`);
      setShowClearConfirm(false);
    } finally {
      setClearing(false);
    }
  }

  async function handleBackup() {
    setError(null);
    setStatus(null);
    try {
      const entries = await fetchAllEntries();
      const json = buildBackupJson(settings, entries);
      const path = await save({
        defaultPath: defaultBackupFilename(),
        filters: [{ name: "JSON", extensions: ["json"] }],
      });
      if (path) {
        await invoke("write_export_file", { path, contents: json });
        setStatus("Backup saved.");
      }
    } catch (err) {
      setError(`Backup failed: ${err}`);
    }
  }

  async function handlePickRestoreFile() {
    setError(null);
    setStatus(null);
    try {
      const picked = await open({ multiple: false, directory: false, filters: [{ name: "JSON", extensions: ["json"] }] });
      const path = Array.isArray(picked) ? picked[0] : picked;
      if (!path) return;
      const text = await invoke<string>("read_import_file", { path });
      const backup = parseBackupJson(text);
      setPendingRestore(backup);
    } catch (err) {
      setError(`Couldn't read that backup file: ${err}`);
    }
  }

  async function performRestore() {
    if (!pendingRestore) return;
    setRestoring(true);
    try {
      await restoreEntries(pendingRestore.entries);
      await saveSettings(pendingRestore.settings);
      setPendingRestore(null);
      onDataChanged();
    } catch (err) {
      setError(`Restore failed: ${err}`);
      setPendingRestore(null);
    } finally {
      setRestoring(false);
    }
  }

  return (
    <Modal title="Settings" onClose={onClose} width={340}>
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Field label="Hourly Rate">
          <NumberInput step="0.01" min="0" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
        </Field>

        <Field label="Currency">
          <TextInput value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} maxLength={3} />
        </Field>

        <Field label={`Date Format (e.g. ${formatDate(TODAY, dateFormat)})`}>
          <Select value={dateFormat} onChange={(e) => setDateFormat(e.target.value as DateFormat)}>
            <option value="american">American (MM/DD/YYYY)</option>
            <option value="british">British (DD/MM/YYYY)</option>
            <option value="german">German (DD.MM.YYYY)</option>
          </Select>
        </Field>

        <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 17 }}>
          <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} />
          Enable Sounds
        </label>

        <div style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>Pay Period (used for Export)</div>
        <div style={{ fontSize: 15, color: "#666", marginTop: -8 }}>
          Defines the date range Export uses for "Current period" reports and payout totals — it doesn't affect the
          calendar view above, which always shows the whole month.
        </div>

        <Field label="Pay Period">
          <Select value={periodType} onChange={(e) => setPeriodType(e.target.value as PeriodType)}>
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="monthly">Monthly</option>
            <option value="custom">Custom</option>
          </Select>
        </Field>

        {periodType === "custom" && (
          <Field label="Custom Period Length (days)">
            <NumberInput
              step="1"
              min="1"
              value={customPeriodDays}
              onChange={(e) => setCustomPeriodDays(e.target.value)}
            />
          </Field>
        )}

        <Field label={periodType === "monthly" ? "Period Start (day of month is used)" : "Period Start Date"}>
          <DateInput value={periodAnchor} onChange={(e) => setPeriodAnchor(e.target.value)} />
        </Field>
        <div style={{ fontSize: 15, color: "#666", marginTop: -8 }}>
          {periodType === "monthly"
            ? "Only the day-of-month matters — pay periods start on this day every month (e.g. the 15th to the 14th)."
            : periodType === "weekly"
              ? "Pick any date that was the first day of one of your pay periods — periods repeat every 7 days from it."
              : periodType === "biweekly"
                ? "Pick any date that was the first day of one of your pay periods — periods repeat every 14 days from it."
                : "Pick any date that was the first day of one of your pay periods — periods repeat every N days from it."}
        </div>

        <div style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>Backup &amp; Restore</div>
        <div style={{ fontSize: 15, color: "#666", marginTop: -8 }}>
          Save everything (entries and settings) to a JSON file, or restore from one. Restoring replaces all current
          data.
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button type="button" onClick={handleBackup}>
            Backup Data…
          </Button>
          <Button type="button" onClick={handlePickRestoreFile}>
            Restore Data…
          </Button>
        </div>

        <div style={{ fontSize: 17, fontWeight: 700, marginTop: 4, color: "#a00" }}>Danger Zone</div>
        <div style={{ fontSize: 15, color: "#666", marginTop: -8 }}>
          Permanently deletes every logged time entry. Your rate, currency, pay period, and export settings are
          untouched.
        </div>
        <div>
          <Button type="button" danger onClick={() => setShowClearConfirm(true)} disabled={clearing}>
            {clearing ? "Clearing…" : "Clear All Data"}
          </Button>
        </div>

        {status && <div style={{ fontSize: 16, color: "#333" }}>{status}</div>}
        {error && <div style={{ color: "#a00", fontSize: 16 }}>{error}</div>}

        <div className="retro-modal-actions">
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" primary disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>

      {showClearConfirm && (
        <ConfirmDialog
          title="Clear All Data"
          message="This permanently deletes every logged time entry. Your rate, currency, pay period, and export settings are kept. This cannot be undone."
          confirmLabel="Yes, Delete Everything"
          danger
          onConfirm={performClearData}
          onCancel={() => setShowClearConfirm(false)}
        />
      )}

      {pendingRestore && (
        <ConfirmDialog
          title="Restore Data"
          message={`This replaces ALL current time entries and settings with the contents of this backup (from ${new Date(pendingRestore.exported_at).toLocaleString()}, ${pendingRestore.entries.length} entries). Your current data will be lost. This cannot be undone.`}
          confirmLabel={restoring ? "Restoring…" : "Yes, Restore"}
          danger
          onConfirm={performRestore}
          onCancel={() => setPendingRestore(null)}
        />
      )}
    </Modal>
  );
}
