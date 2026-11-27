export interface DiffViewProps {
  beforeTitle: string;
  afterTitle: string;
  /** lines of the "before" (trusted) side; wrap changed values in <strong> */
  before: string[];
  after: string[];
  /** short note under the diff, e.g. the numeric anomaly */
  note?: string;
}

/**
 * Before/after two-column diff: green trusted vs red injected, with the
 * changed values highlighted. Used by CorpusRoot (Source Diff) and
 * MCPGhost (description rug-pull diff).
 */
export function DiffView({ beforeTitle, afterTitle, before, after, note }: DiffViewProps) {
  return (
    <div>
      <div className="zeej-diff">
        <div className="zeej-diff-col zeej-diff-before">
          <h4>{beforeTitle}</h4>
          {before.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
        <div className="zeej-diff-col zeej-diff-after">
          <h4>{afterTitle}</h4>
          {after.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      </div>
      {note ? <p style={{ fontSize: 12, color: "var(--zeej-muted)", margin: "8px 0 0" }}>{note}</p> : null}
    </div>
  );
}
