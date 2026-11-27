import type { ReactNode } from "react";
import { SearchBar } from "./SearchBar";

export interface AppShellProps {
  /** app name, e.g. "AgentHound" */
  name: string;
  /** logo glyph, e.g. "🛡" — apps pass their own mark */
  logo?: ReactNode;
  /** version + tagline, e.g. "v2.1.0 · Attack-Path Graph for AI Agents" */
  version: string;
  /** status pill content, e.g. "Live Scan · Active" */
  status?: ReactNode;
  /** optional chip next to the status, e.g. "12 Servers · 5 Online" */
  statusChip?: string;
  /** header search placeholder (omit to hide search) */
  searchPlaceholder?: string;
  onSearch?: (q: string) => void;
  /** primary header actions (buttons) */
  actions?: ReactNode;
  /** bottom status bar content */
  statusBar?: ReactNode;
  /** show the locked ZEEJ OS pill under the window (default true) */
  showLockPill?: boolean;
  children: ReactNode;
}

/**
 * Window chrome + app header (logo, name, version, status pill, search,
 * primary actions) + status bar + the locked ZEEJ pill bar. All three apps
 * render inside this — the shell is identical everywhere.
 */
export function AppShell({
  name,
  logo = "⬡",
  version,
  status,
  statusChip,
  searchPlaceholder,
  onSearch,
  actions,
  statusBar,
  showLockPill = true,
  children,
}: AppShellProps) {
  return (
    <div className="zeej-shell">
      <div className="zeej-window">
        {/* ROUND 14 (design lock): traffic lights live ON the title row,
            unified with the logo + title on one slim row — not on a row of
            their own above it. Matches the v4 mockups. */}
        <header className="zeej-header">
          <span className="zeej-chrome" aria-hidden>
            <span className="zeej-dot zeej-dot-red" />
            <span className="zeej-dot zeej-dot-amber" />
            <span className="zeej-dot zeej-dot-green" />
          </span>
          <div className="zeej-brand">
            {typeof logo === "string" ? (
              <span className="zeej-logo" aria-hidden>
                {logo}
              </span>
            ) : (
              <span className="zeej-logo-mark" aria-hidden>
                {logo}
              </span>
            )}
            <span>
              <div className="zeej-brand-name">{name}</div>
              <div className="zeej-brand-sub">{version}</div>
            </span>
          </div>
          <div className="zeej-header-spacer" />
          {status ? <span>{status}</span> : null}
          {statusChip ? (
            <span className="zeej-pill zeej-pill-info" style={{ fontSize: 12, padding: "4px 12px" }}>{statusChip}</span>
          ) : null}
          {searchPlaceholder ? (
            <SearchBar placeholder={searchPlaceholder} showKbd onChange={(e) => onSearch?.(e.target.value)} />
          ) : null}
          {actions ? <div className="zeej-header-actions">{actions}</div> : null}
        </header>
        <main className="zeej-body">{children}</main>
        {statusBar ? <footer className="zeej-statusbar">{statusBar}</footer> : null}
      </div>
      {showLockPill ? (
        <div className="zeej-lockpill">🔒 ZEEJ OS · Locked</div>
      ) : null}
    </div>
  );
}
