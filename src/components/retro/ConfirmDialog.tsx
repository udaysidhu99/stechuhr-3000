import { useEffect, useState } from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { playAlert } from "../../lib/sound";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    playAlert();
  }, []);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onCancel} width={320}>
      <div style={{ fontSize: 14, lineHeight: 1.5 }}>{message}</div>
      <div className="retro-modal-actions">
        <Button type="button" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button type="button" primary danger={danger} onClick={handleConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
