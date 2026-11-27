import type { ReactNode } from "react";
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
export declare function AppShell({ name, logo, version, status, statusChip, searchPlaceholder, onSearch, actions, statusBar, showLockPill, children, }: AppShellProps): import("react").JSX.Element;
