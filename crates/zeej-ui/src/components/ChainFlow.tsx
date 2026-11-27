import { StatusPill, type PillTone } from "./StatusPill";

export interface FlowStage {
  step: string;
  title: string;
  detail: string;
  severity: PillTone;
  severityLabel: string;
  source?: string;
  target?: string;
  meta?: string;
}

export interface ChainFlowProps {
  stages: FlowStage[];
  onSelectStage?: (stage: FlowStage) => void;
}

/**
 * Horizontal staged flow (MCPGhost poison chain): 4 stage cards, each with
 * severity pill, title, detail, source/target lines. Click a stage to see
 * the exact poisoned description + hash (handled by the app).
 */
export function ChainFlow({ stages, onSelectStage }: ChainFlowProps) {
  return (
    <div className="zeej-flow">
      {stages.map((s) => (
        <div
          key={s.step}
          className="zeej-flow-stage"
          onClick={() => onSelectStage?.(s)}
          role={onSelectStage ? "button" : undefined}
          tabIndex={onSelectStage ? 0 : undefined}
          onKeyDown={onSelectStage ? (e) => { if (e.key === "Enter") onSelectStage(s); } : undefined}
          style={onSelectStage ? { cursor: "pointer" } : undefined}
        >
          <StatusPill tone={s.severity} label={s.severityLabel} />
          <h4>{s.step} · {s.title}</h4>
          <p>{s.detail}</p>
          {s.source ? <div className="zeej-flow-meta">Source: {s.source}</div> : null}
          {s.target ? <div className="zeej-flow-meta">Target: {s.target}</div> : null}
          {s.meta ? <div className="zeej-flow-meta">{s.meta}</div> : null}
        </div>
      ))}
    </div>
  );
}
