import type { ReactNode } from "react";
import { Button } from "./Button";

export type OutcomeTone = "success" | "danger" | "warning" | "info";

export interface EvidencePanelProps {
  /** e.g. "Blocked & Contained" */
  outcome: string;
  outcomeTone?: OutcomeTone;
  /** e.g. "Policy: prevent_exfil v3" */
  policy?: string;
  sessionId: string;
  fileName: string;
  sha256: string;
  sizeLabel: string;
  onDownload?: () => void;
  children?: ReactNode;
}

/**
 * Evidence file row (filename + SHA-256 + size) + Download, outcome banner,
 * session ID. Used by all three apps for the chain-of-custody proof.
 */
export function EvidencePanel({
  outcome,
  outcomeTone = "success",
  policy,
  sessionId,
  fileName,
  sha256,
  sizeLabel,
  onDownload,
  children,
}: EvidencePanelProps) {
  const short = sha256.length > 12 ? `${sha256.slice(0, 5)}…${sha256.slice(-4)}` : sha256;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className={`zeej-banner zeej-banner-${outcomeTone}`}>
        <span aria-hidden>{outcomeTone === "success" ? "●" : outcomeTone === "danger" ? "▲" : "●"}</span>
        {outcome}
        {policy ? <span style={{ fontWeight: 400, opacity: 0.85 }}>· {policy}</span> : null}
      </div>
      <div className="zeej-evidence-file">
        <span style={{ fontSize: 18 }} aria-hidden>📎</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="mono zeej-mono">{fileName}</div>
          <div className="meta zeej-num">
            SHA-256: {short} · {sizeLabel}
          </div>
          <div className="meta zeej-mono">Session: {sessionId}</div>
        </div>
        {onDownload ? (
          <Button variant="ghost" size={32} icon="↓" onClick={onDownload}>
            Download Evidence
          </Button>
        ) : null}
      </div>
      {children}
    </div>
  );
}
