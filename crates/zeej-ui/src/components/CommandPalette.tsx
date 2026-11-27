import { useEffect, useMemo, useRef, useState } from "react";

export interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon?: string;
  run: () => void;
}

export interface CommandPaletteProps {
  items: PaletteItem[];
  open: boolean;
  onClose: () => void;
  /** placeholder in the input */
  placeholder?: string;
}

/**
 * Raycast-style Cmd+K palette: jump to any screen, run any pre-built query,
 * recent items. Apps wire ⌘K/Ctrl+K to open it; Esc closes.
 */
export function CommandPalette({ items, open, onClose, placeholder = "Type a command or search…" }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open ]);

  useEffect(() => {
    if (active >= filtered.length) setActive(0);
  }, [active, filtered.length]);

  if (!open) return null;

  const groups = Array.from(new Set(filtered.map((i) => i.group)));

  const run = (item: PaletteItem) => {
    onClose();
    item.run();
  };

  return (
    <div className="zeej-palette-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="zeej-palette" onClick={(e) => e.stopPropagation()}>
        <div className="zeej-palette-input">
          <span aria-hidden>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(filtered.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter") { const item = filtered[active]; if (item) run(item); }
            }}
            placeholder={placeholder}
          />
          <span className="zeej-kbd">ESC</span>
        </div>
        <div className="zeej-palette-list">
          {filtered.length === 0 ? (
            <div style={{ padding: 16, color: "var(--zeej-muted)", fontSize: 13 }}>No matching commands.</div>
          ) : null}
          {groups.map((g) => (
            <div key={g}>
              <div className="zeej-palette-group">{g}</div>
              {filtered
                .filter((i) => i.group === g)
                .map((item) => {
                  const idx = filtered.indexOf(item);
                  return (
                    <div
                      key={item.id}
                      className={`zeej-palette-item ${idx === active ? "zeej-palette-item-active" : ""}`}
                      onMouseEnter={() => setActive(idx)}
                      onClick={() => run(item)}
                    >
                      <span aria-hidden>{item.icon ?? "›"}</span>
                      <span>{item.label}</span>
                      {item.hint ? <span className="hint">{item.hint}</span> : null}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Hook: open the palette on Cmd+K / Ctrl+K. Returns [open, setOpen]. */
export function useCommandPalette(): [boolean, (v: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return [open, setOpen];
}
