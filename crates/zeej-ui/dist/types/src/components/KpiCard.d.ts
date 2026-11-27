import type { ReactNode } from "react";
export interface Trend {
    /** signed percent, e.g. +14.2 or -25 */
    value: number;
    /** period label, e.g. "vs 24h" / "vs last 7d" */
    period: string;
}
export interface KpiCardProps {
    label: string;
    /** large tabular value, e.g. "92/100" or "Nov 13, 11:55" */
    value: string;
    /** render the value in accent blue (risk scores) */
    accentValue?: boolean;
    sub?: string;
    trend?: Trend;
    /** small inline SVG sparkline points (0–100 range, optional) */
    sparkline?: number[];
    icon?: ReactNode;
}
/** Trend badge: ▲/▼ + % + period. Green = good direction, red = bad. */
export declare function TrendBadge({ trend, invert }: {
    trend: Trend;
    invert?: boolean;
}): import("react").JSX.Element;
/**
 * KPI card: 11px uppercase label + large bold tabular value + trend badge
 * + optional sparkline. Used by all three apps' KPI header rows.
 */
export declare function KpiCard({ label, value, accentValue, sub, trend, sparkline, icon }: KpiCardProps): import("react").JSX.Element;
