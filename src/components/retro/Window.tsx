import type { ReactNode } from "react";
import "./Window.css";

interface WindowProps {
  title: string;
  children: ReactNode;
}

export function Window({ title, children }: WindowProps) {
  return (
    <div className="retro-window retro-raised">
      <div className="retro-titlebar">
        <div className="title-tab">{title}</div>
      </div>
      <div className="retro-window-content">{children}</div>
    </div>
  );
}
