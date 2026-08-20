import { useState, type FormEvent } from "react";
import { Modal } from "../components/retro/Modal";
import { Button } from "../components/retro/Button";
import { Field, DateInput, TimeInput, NumberInput, TextArea } from "../components/retro/Inputs";
import { computeHoursFromTimes, isOvernight } from "../lib/hours";
import { todayIso } from "../lib/period";
import { playChime } from "../lib/sound";
import type { EntryInput } from "../db";
import type { TimeEntry } from "../types";

interface AddEditEntryDialogProps {
  entry: TimeEntry | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (input: EntryInput) => Promise<void>;
}

type Mode = "times" | "hours";

export function AddEditEntryDialog({ entry, defaultDate, onClose, onSave }: AddEditEntryDialogProps) {
  const [mode, setMode] = useState<Mode>(entry?.start_time && entry?.end_time ? "times" : "hours");
  const [date, setDate] = useState(entry?.entry_date ?? defaultDate ?? todayIso());
  const [startTime, setStartTime] = useState(entry?.start_time ?? "");
  const [endTime, setEndTime] = useState(entry?.end_time ?? "");
  const [manualHours, setManualHours] = useState(entry?.hours != null ? String(entry.hours) : "");
  const [description, setDescription] = useState(entry?.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const computedHours = mode === "times" ? computeHoursFromTimes(startTime, endTime) : Number(manualHours);
  const overnight = mode === "times" && isOvernight(startTime, endTime);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) {
      setError("Please choose a date.");
      return;
    }
    const hours = mode === "times" ? computeHoursFromTimes(startTime, endTime) : Number(manualHours);
    if (hours == null || Number.isNaN(hours) || hours <= 0) {
      setError(mode === "times" ? "Please enter both a start and end time." : "Please enter hours greater than 0.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        entry_date: date,
        start_time: mode === "times" ? startTime : null,
        end_time: mode === "times" ? endTime : null,
        hours,
        description,
      });
      playChime();
    } catch (err) {
      setError(`Failed to save: ${err}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={entry ? "Edit Entry" : "Add Entry"} onClose={onClose} width={360}>
      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Field label="Date">
          <DateInput value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>

        <div style={{ display: "flex", gap: 8 }}>
          <Button type="button" primary={mode === "times"} onClick={() => setMode("times")}>
            Start / End
          </Button>
          <Button type="button" primary={mode === "hours"} onClick={() => setMode("hours")}>
            Hours Directly
          </Button>
        </div>

        {mode === "times" ? (
          <div style={{ display: "flex", gap: 8 }}>
            <Field label="Start Time">
              <TimeInput value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </Field>
            <Field label="End Time">
              <TimeInput value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </Field>
          </div>
        ) : (
          <Field label="Hours">
            <NumberInput
              step="0.25"
              min="0"
              value={manualHours}
              onChange={(e) => setManualHours(e.target.value)}
            />
          </Field>
        )}

        {computedHours != null && !Number.isNaN(computedHours) && computedHours > 0 && (
          <div style={{ fontSize: 16, color: "#333" }}>
            = {computedHours.toFixed(2)} hours{overnight ? " (next day)" : ""}
          </div>
        )}

        <Field label="Task Description">
          <TextArea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What did you work on?" />
        </Field>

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
    </Modal>
  );
}
