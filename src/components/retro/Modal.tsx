import { useEffect } from "react";
import type { ReactNode } from "react";
import "./Modal.css";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: number;
}

const modalStack: (() => void)[] = [];

export function Modal({ title, onClose, children, width = 380 }: ModalProps) {
  useEffect(() => {
    modalStack.push(onClose);
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && modalStack[modalStack.length - 1] === onClose) {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      const idx = modalStack.lastIndexOf(onClose);
      if (idx !== -1) modalStack.splice(idx, 1);
    };
  }, [onClose]);

  return (
    <div className="retro-modal-overlay" onMouseDown={onClose}>
      <div
        className="retro-modal retro-raised"
        style={{ width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="retro-titlebar">
          <div className="title-tab">{title}</div>
          <button className="retro-modal-close retro-raised" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>
        <div className="retro-modal-content">{children}</div>
      </div>
    </div>
  );
}
