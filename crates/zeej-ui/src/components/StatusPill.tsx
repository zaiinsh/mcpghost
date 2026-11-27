export type PillTone =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "poisoned"
  | "clean"
  | "active"
  | "offline"
  | "warning"
  | "ok"
  | "info"
  | "neutral";

export interface StatusPillProps {
  tone: PillTone;
  label: string;
  /** show the leading dot (default true) */
  dot?: boolean;
}

/**
 * Small status pill, always with a dot. Semantic colours only:
 * Critical/Poisoned = red, High/Medium = amber, Low/Clean/Active = green.
 */
export function StatusPill({ tone, label, dot = true }: StatusPillProps) {
  return (
    <span className={`zeej-pill zeej-pill-${tone}`}>
      {dot ? <span className="zeej-pill-dot" aria-hidden /> : null}
      {label}
    </span>
  );
}

/** Map a 0–100 risk score to the locked pill tone. */
export function riskTone(score: number): PillTone {
  if (score >= 70) return "critical";
  if (score >= 50) return "high";
  if (score >= 30) return "medium";
  return "low";
}

/** Map a 0–100 risk score to its locked label. */
export function riskLabel(score: number): string {
  if (score >= 70) return "Critical";
  if (score >= 50) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}
