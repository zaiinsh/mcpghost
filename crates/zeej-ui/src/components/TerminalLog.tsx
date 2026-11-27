import { useState } from "react";
import { Button } from "./Button";

export type LogLevel = "INFO" | "WARN" | "ERROR" | "SUCCESS";

export interface LogLine {
  time: string;
  level: LogLevel;
  message: string;
}

export interface TerminalLogProps {
  lines: LogLine[];
  /** show Copy + Download buttons (default true) */
  actions?: boolean;
  title?: string;
}

/** Dark terminal panel: colour-coded INFO/WARN/ERROR/SUCCESS lines + timestamps. */
export function TerminalLog({ lines, actions = true, title }: TerminalLogProps) {
  const [copied, setCopied] = useState(false);

  const text = lines.map((l) => `${l.time} ${l.level} ${l.message}`).join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "replay-log.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {title || actions ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          {title ? <span className="zeej-label">{title}</span> : <span />}
          {actions ? (
            <span style={{ display: "flex", gap: 6 }}>
              <Button variant="ghost" size={32} onClick={copy}>{copied ? "Copied ✓" : "Copy"}</Button>
              <Button variant="ghost" size={32} icon="↓" onClick={download}>Download</Button>
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="zeej-term" role="log" aria-label="Replay log">
        {lines.map((l, i) => (
          <div key={i} className="zeej-term-line">
            <span className="zeej-term-ts">{l.time}</span>
            <span className={`zeej-term-level zeej-term-${l.level.toLowerCase()}`}>{l.level}</span>
            <span>{l.message}</span>
          </div>
        ))}
        {lines.length === 0 ? <div className="zeej-term-line">No log lines yet.</div> : null}
      </div>
    </div>
  );
}
