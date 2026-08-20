import { useState, type FormEvent } from "react";
import { save } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import { Modal } from "../components/retro/Modal";
import { Button } from "../components/retro/Button";
import { Field, DateInput } from "../components/retro/Inputs";
import { fetchEntriesInRange, saveSettings } from "../db";
import { useSettingsContext } from "../context/SettingsContext";
import { formatPeriodLabel } from "../lib/period";
import { playChime } from "../lib/sound";
import {
  buildCsv,
  buildText,
  defaultExportFilename,
  EXPORT_FIELD_OPTIONS,
  parseExportFields,
  serializeExportFields,
  type ExportField,
} from "../lib/export";
import type { PeriodRange, Settings } from "../types";

interface ExportDialogProps {
  currentRange: PeriodRange;
  settings: Settings;
  onClose: () => void;
}

export function ExportDialog({ currentRange, settings, onClose }: ExportDialogProps) {
  const { reloadSettings } = useSettingsContext();
  const [useCustomRange, setUseCustomRange] = useState(false);
  const [rangeStart, setRangeStart] = useState(currentRange.start);
  const [rangeEnd, setRangeEnd] = useState(currentRange.end);
  const [exportCsv, setExportCsv] = useState(true);
  const [exportText, setExportText] = useState(true);
  const [fields, setFields] = useState<ExportField[]>(parseExportFields(settings.export_fields));
  const [status, setStatus] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  async function toggleField(field: ExportField) {
    const next = fields.includes(field) ? fields.filter((f) => f !== field) : [...fields, field];
    if (next.length === 0) return;
    setFields(next);
    await saveSettings({ ...settings, export_fields: serializeExportFields(next) });
    await reloadSettings();
  }

  async function handleExport(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    if (!exportCsv && !exportText) {
      setStatus("Choose at least one format.");
      return;
    }
    const range: PeriodRange = useCustomRange ? { start: rangeStart, end: rangeEnd } : currentRange;
    if (range.start > range.end) {
      setStatus("Start date must be before end date.");
      return;
    }

    setExporting(true);
    try {
      const entries = await fetchEntriesInRange(range.start, range.end);
      let wroteAny = false;

      if (exportCsv) {
        const path = await save({
          defaultPath: defaultExportFilename(range, "csv"),
          filters: [{ name: "CSV", extensions: ["csv"] }],
        });
        if (path) {
          await invoke("write_export_file", { path, contents: buildCsv(entries, range, settings, fields) });
          wroteAny = true;
        }
      }

      if (exportText) {
        const path = await save({
          defaultPath: defaultExportFilename(range, "txt"),
          filters: [{ name: "Text", extensions: ["txt"] }],
        });
        if (path) {
          await invoke("write_export_file", { path, contents: buildText(entries, range, settings, fields) });
          wroteAny = true;
        }
      }

      setStatus(wroteAny ? "Export complete." : "Export cancelled.");
      if (wroteAny) playChime();
    } catch (err) {
      setStatus(`Export failed: ${err}`);
    } finally {
      setExporting(false);
    }
  }

  return (
    <Modal title="Export Report" onClose={onClose} width={360}>
      <form onSubmit={handleExport} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <label style={{ display: "flex", gap: 6, fontSize: 17, alignItems: "center" }}>
            <input type="radio" checked={!useCustomRange} onChange={() => setUseCustomRange(false)} />
            Current pay period ({formatPeriodLabel(currentRange)})
          </label>
          <label style={{ display: "flex", gap: 6, fontSize: 17, alignItems: "center" }}>
            <input type="radio" checked={useCustomRange} onChange={() => setUseCustomRange(true)} />
            Custom range
          </label>
        </div>

        {useCustomRange && (
          <div style={{ display: "flex", gap: 8 }}>
            <Field label="From">
              <DateInput value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} />
            </Field>
            <Field label="To">
              <DateInput value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} />
            </Field>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={{ display: "flex", gap: 6, fontSize: 17, alignItems: "center" }}>
            <input type="checkbox" checked={exportCsv} onChange={(e) => setExportCsv(e.target.checked)} />
            CSV (spreadsheet)
          </label>
          <label style={{ display: "flex", gap: 6, fontSize: 17, alignItems: "center" }}>
            <input type="checkbox" checked={exportText} onChange={(e) => setExportText(e.target.checked)} />
            Plain text
          </label>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Fields to include</div>
          {EXPORT_FIELD_OPTIONS.map((opt) => (
            <label key={opt.key} style={{ display: "flex", gap: 6, fontSize: 17, alignItems: "center" }}>
              <input type="checkbox" checked={fields.includes(opt.key)} onChange={() => toggleField(opt.key)} />
              {opt.label}
            </label>
          ))}
          <div style={{ fontSize: 15, color: "#666" }}>
            Saved automatically as your default for future exports. Totals and Gross Payout are always included.
          </div>
        </div>

        {status && (
          <div style={{ fontSize: 16, color: status.startsWith("Export failed") ? "#a00" : "#333" }}>{status}</div>
        )}

        <div className="retro-modal-actions">
          <Button type="button" onClick={onClose}>
            Close
          </Button>
          <Button type="submit" primary disabled={exporting}>
            {exporting ? "Exporting…" : "Export"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
