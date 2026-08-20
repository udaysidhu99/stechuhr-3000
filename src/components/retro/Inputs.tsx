import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import "./Inputs.css";

type FieldProps = { label?: string; children: ReactNode };

export function Field({ label, children }: FieldProps) {
  return (
    <label className="retro-field">
      {label && <span className="retro-field-label">{label}</span>}
      {children}
    </label>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type={props.type ?? "text"} className={`retro-inset retro-input ${props.className ?? ""}`} />;
}

export function NumberInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type="number" className={`retro-inset retro-input ${props.className ?? ""}`} />;
}

export function DateInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type="date" className={`retro-inset retro-input ${props.className ?? ""}`} />;
}

export function TimeInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type="time" className={`retro-inset retro-input ${props.className ?? ""}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`retro-inset retro-input ${props.className ?? ""}`} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`retro-inset retro-input ${props.className ?? ""}`} />;
}
