import type { ReactNode } from "react";

export interface TraceStep {
  title: string;
  body: ReactNode;
  /** banner shown at the top of the step, e.g. "WRONG ANSWER DETECTED" */
  banner?: { tone: "danger" | "warning" | "success" | "info"; text: string };
  meta?: string;
}

export interface TraceViewProps {
  /** e.g. "LAST QUERY · Nov 13, 11:55 · LATENCY 340ms" */
  header: string;
  steps: TraceStep[];
  /** 0–100 confidence meter shown under the last step */
  confidence?: { value: number; label: string };
}

/**
 * Vertical retrieval trace (CorpusRoot): Query → Retrieved Doc → Answer →
 * Validation Diff, with confidence meters and banners.
 */
export function TraceView({ header, steps, confidence }: TraceViewProps) {
  return (
    <div className="zeej-trace">
      <div className="zeej-label" style={{ textAlign: "center" }}>{header}</div>
      {steps.map((s, i) => (
        <div key={i} className="zeej-trace-step">
          <div className="zeej-card-header" style={{ marginBottom: 6 }}>{s.title}</div>
          {s.banner ? (
            <div className={`zeej-banner zeej-banner-${s.banner.tone}`} style={{ marginBottom: 8 }}>
              {s.banner.text}
            </div>
          ) : null}
          <div style={{ fontSize: 13, color: "var(--zeej-ink-soft)" }}>{s.body}</div>
          {s.meta ? <div className="zeej-flow-meta">{s.meta}</div> : null}
        </div>
      ))}
      {confidence ? (
        <div className="zeej-trace-step">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span className="zeej-label">{confidence.label}</span>
            <span className="zeej-num" style={{ fontWeight: 700, color: "var(--zeej-ink)" }}>{confidence.value}%</span>
          </div>
          <div className="zeej-meter">
            <div className="zeej-meter-fill" style={{ width: `${Math.max(0, Math.min(100, confidence.value))}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
