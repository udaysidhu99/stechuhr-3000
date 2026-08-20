import type { ButtonHTMLAttributes } from "react";
import "./Button.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
  danger?: boolean;
}

export function Button({ primary, danger, className, ...rest }: ButtonProps) {
  const classes = [
    "retro-button",
    "retro-raised",
    primary ? "retro-button-primary" : "",
    danger ? "retro-button-danger" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <button className={classes} {...rest} />;
}
