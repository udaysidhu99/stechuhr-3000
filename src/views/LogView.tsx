import { useEffect, useMemo, useRef, useState } from "react";
import type { CheckMenuItem } from "@tauri-apps/api/menu";
import { Button } from "../components/retro/Button";
import { Calendar } from "../components/retro/Calendar";
import { ConfirmDialog } from "../components/retro/ConfirmDialog";
import { useSettingsContext } from "../context/SettingsContext";
import { useEntries } from "../hooks/useEntries";
import { createEntry, deleteEntry, saveSettings, updateEntry } from "../db";
import { buildAppMenu } from "../lib/menu";
import {
  periodContaining,
  monthRange,
  shiftMonth,
  formatMonthLabel,
  formatDate,
  todayIso,
  isoYearMonth,
} from "../lib/period";
import { formatCurrency, formatHours } from "../lib/hours";
import { AddEditEntryDialog } from "./AddEditEntryDialog";
import { SettingsDialog } from "./SettingsDialog";
import { ExportDialog } from "./ExportDialog";
import type { TimeEntry } from "../types";
import "./LogView.css";
import "../components/retro/Table.css";

const TODAY = todayIso();
const [TODAY_YEAR, TODAY_MONTH] = isoYearMonth(TODAY);

export function LogView() {
  const { settings, reloadSettings } = useSettingsContext();
  const [viewDate, setViewDate] = useState(TODAY);
  const [calendarAnchor, setCalendarAnchor] = useState({ year: TODAY_YEAR, month: TODAY_MONTH });
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null | "new">(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState<TimeEntry | null>(null);

  const monthRangeValue = useMemo(
    () => monthRange(calendarAnchor.year, calendarAnchor.month),
    [calendarAnchor.year, calendarAnchor.month],
  );
  const { entries, loading } = useEntries(monthRangeValue, refreshKey);

  const hoursByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of entries) map[e.entry_date] = (map[e.entry_date] ?? 0) + e.hours;
    return map;
  }, [entries]);

  const payPeriodRange = useMemo(() => (settings ? periodContaining(TODAY, settings) : null), [settings]);

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const grossPayout = settings ? totalHours * settings.hourly_rate : 0;

  function bumpRefresh() {
    setRefreshKey((k) => k + 1);
  }

  function goToday() {
    setViewDate(TODAY);
    setCalendarAnchor({ year: TODAY_YEAR, month: TODAY_MONTH });
  }

  function goPrevMonth() {
    const [y, m] = shiftMonth(calendarAnchor.year, calendarAnchor.month, -1);
    setCalendarAnchor({ year: y, month: m });
  }

  function goNextMonth() {
    const [y, m] = shiftMonth(calendarAnchor.year, calendarAnchor.month, 1);
    setCalendarAnchor({ year: y, month: m });
  }

  async function confirmDelete() {
    if (!deletingEntry) return;
    await deleteEntry(deletingEntry.id);
    setDeletingEntry(null);
    bumpRefresh();
  }

  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const menuBuiltRef = useRef(false);
  const soundMenuItemRef = useRef<CheckMenuItem | null>(null);

  useEffect(() => {
    if (!settings || menuBuiltRef.current) return;
    menuBuiltRef.current = true;
    buildAppMenu({
      onAddEntry: () => setEditingEntry("new"),
      onOpenSettings: () => setShowSettings(true),
      onOpenExport: () => setShowExport(true),
      onToggleSound: async (checked) => {
        if (!settingsRef.current) return;
        await saveSettings({ ...settingsRef.current, sound_enabled: checked });
        await reloadSettings();
      },
      initialSoundEnabled: settings.sound_enabled,
    }).then(({ soundItem }) => {
      soundMenuItemRef.current = soundItem;
    });
  }, [settings, reloadSettings]);

  useEffect(() => {
    soundMenuItemRef.current?.setChecked(settings?.sound_enabled ?? true).catch(() => {});
  }, [settings?.sound_enabled]);

  if (!settings || !payPeriodRange) {
    return <div className="retro-table-empty">Loading…</div>;
  }

  return (
    <div className="log-view-layout">
      <Calendar
        year={calendarAnchor.year}
        month={calendarAnchor.month}
        selectedDate={viewDate}
        todayDate={TODAY}
        hoursByDate={hoursByDate}
        onSelectDate={setViewDate}
        onMonthChange={(year, month) => setCalendarAnchor({ year, month })}
      />

      <div className="log-view">
        <div className="log-toolbar">
          <div className="log-period-nav">
            <Button onClick={goPrevMonth}>&larr; Prev</Button>
            <span className="log-period-label">{formatMonthLabel(calendarAnchor.year, calendarAnchor.month)}</span>
            <Button onClick={goNextMonth}>Next &rarr;</Button>
            <Button onClick={goToday}>Today</Button>
          </div>
          <div className="log-toolbar-actions">
            <Button onClick={() => setShowExport(true)}>Export…</Button>
            <Button onClick={() => setShowSettings(true)}>Settings…</Button>
            <Button primary onClick={() => setEditingEntry("new")}>
              + Add Entry
            </Button>
          </div>
        </div>

        <div className="retro-table-wrap log-table-wrap">
          {loading ? (
            <div className="retro-table-empty">Loading…</div>
          ) : entries.length === 0 ? (
            <div className="retro-table-empty">No entries logged this month yet.</div>
          ) : (
            <table className="retro-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Hours</th>
                  <th>Description</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} className={entry.entry_date === viewDate ? "selected" : ""}>
                    <td>{formatDate(entry.entry_date, settings.date_format)}</td>
                    <td>{entry.start_time && entry.end_time ? `${entry.start_time}–${entry.end_time}` : "—"}</td>
                    <td>{formatHours(entry.hours)}</td>
                    <td>{entry.description || <span style={{ color: "#999" }}>—</span>}</td>
                    <td className="retro-table-actions">
                      <Button onClick={() => setEditingEntry(entry)}>Edit</Button>
                      <Button onClick={() => setDeletingEntry(entry)}>Delete</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="log-totals">
          <div>
            <strong>Total Hours:</strong> {formatHours(totalHours)}
          </div>
          <div>
            <strong>Gross Payout:</strong> {formatCurrency(grossPayout, settings.currency)}
          </div>
        </div>
      </div>

      {editingEntry !== null && (
        <AddEditEntryDialog
          entry={editingEntry === "new" ? null : editingEntry}
          defaultDate={viewDate}
          onClose={() => setEditingEntry(null)}
          onSave={async (input) => {
            if (editingEntry === "new") {
              await createEntry(input);
            } else {
              await updateEntry(editingEntry.id, input);
            }
            bumpRefresh();
            setEditingEntry(null);
          }}
        />
      )}

      {showSettings && (
        <SettingsDialog
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSaved={reloadSettings}
          onDataChanged={async () => {
            bumpRefresh();
            await reloadSettings();
            setShowSettings(false);
          }}
        />
      )}

      {showExport && (
        <ExportDialog currentRange={payPeriodRange} settings={settings} onClose={() => setShowExport(false)} />
      )}

      {deletingEntry && (
        <ConfirmDialog
          title="Delete Entry"
          message={`Delete the entry for ${formatDate(deletingEntry.entry_date, settings.date_format)} (${formatHours(deletingEntry.hours)}h)? This cannot be undone.`}
          confirmLabel="Delete"
          danger
          onConfirm={confirmDelete}
          onCancel={() => setDeletingEntry(null)}
        />
      )}
    </div>
  );
}
