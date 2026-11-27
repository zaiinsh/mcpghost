import type { ReactNode } from "react";
import { StatusPill, type PillTone } from "./StatusPill";

export interface DataRowProps {
  /** glyph / emoji icon, e.g. "🛡" — rendered in the blue icon tile */
  icon?: ReactNode;
  name: string;
  sub?: string;
  /** status pill on the right */
  pill?: { tone: PillTone; label: string };
  /** right-aligned tabular number (risk score, count, …) */
  value?: string | number;
  valueAccent?: boolean;
  /** small coloured dot before the name (inventory status) */
  dotColor?: string;
  onClick?: () => void;
  selected?: boolean;
}

/**
 * Structured data row: icon + name + sub-label (left), pill + right-aligned
 * number (right), hairline divider. Replaces plain text lists.
 */
export function DataRow({
  icon,
  name,
  sub,
  pill,
  value,
  valueAccent = false,
  dotColor,
  onClick,
  selected = false,
}: DataRowProps) {
  return (
    <div
      className={`zeej-row ${onClick ? "zeej-row-clickable" : ""} ${selected ? "zeej-row-selected" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter") onClick(); } : undefined}
    >
      {dotColor ? <span className="zeej-dot-status" style={{ background: dotColor }} aria-hidden /> : null}
      {icon ? <span className="zeej-row-icon" aria-hidden>{icon}</span> : null}
      <div className="zeej-row-main">
        <div className="zeej-row-name">{name}</div>
        {sub ? <div className="zeej-row-sub">{sub}</div> : null}
      </div>
      <div className="zeej-row-right">
        {pill ? <StatusPill tone={pill.tone} label={pill.label} /> : null}
        {value !== undefined ? (
          <span className={`zeej-row-num ${valueAccent ? "zeej-row-num-accent" : ""}`}>{value}</span>
        ) : null}
      </div>
    </div>
  );
}
