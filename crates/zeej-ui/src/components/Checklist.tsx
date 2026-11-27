export interface ChecklistItem {
  id: string;
  label: string;
  note?: string;
  done: boolean;
}

export interface ChecklistProps {
  items: ChecklistItem[];
  onToggle: (id: string) => void;
  /** optional re-scan action shown under the list */
  onRescan?: () => void;
  rescanLabel?: string;
}

/** Mitigation checklist with checked/unchecked states + re-scan action. */
export function Checklist({ items, onToggle, onRescan, rescanLabel = "Re-scan to confirm" }: ChecklistProps) {
  const done = items.filter((i) => i.done).length;
  return (
    <div>
      <div className="zeej-label" style={{ marginBottom: 4 }}>
        {done} of {items.length} applied
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          className={`zeej-check ${item.done ? "zeej-check-done" : ""}`}
          onClick={() => onToggle(item.id)}
          role="checkbox"
          aria-checked={item.done}
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(item.id); } }}
        >
          <span className="zeej-check-box" aria-hidden>{item.done ? "✓" : ""}</span>
          <span>
            <span className="zeej-check-label">{item.label}</span>
            {item.note ? <div className="zeej-check-note">{item.note}</div> : null}
          </span>
        </div>
      ))}
      {onRescan ? (
        <button type="button" className="zeej-mini-btn" style={{ marginTop: 10 }} onClick={onRescan}>
          ⟳ {rescanLabel}
        </button>
      ) : null}
    </div>
  );
}
