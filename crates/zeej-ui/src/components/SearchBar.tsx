import type { InputHTMLAttributes } from "react";

export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** placeholder, e.g. "Search agents, paths, nodes…" */
  placeholder?: string;
  /** show the ⌘K hint (default false — only in the app header) */
  showKbd?: boolean;
  onClear?: () => void;
}

/** Search input: 36px high, white, 1px border, focus ring in accent blue. */
export function SearchBar({ placeholder = "Search…", showKbd = false, onClear, value, ...rest }: SearchBarProps) {
  return (
    <label className="zeej-search">
      <span className="zeej-search-icon" aria-hidden>⌕</span>
      <input type="search" placeholder={placeholder} value={value} {...rest} />
      {value !== undefined && value !== "" && onClear ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--zeej-muted)" }}
        >
          ✕
        </button>
      ) : null}
      {showKbd ? <span className="zeej-kbd">⌘K</span> : null}
    </label>
  );
}
