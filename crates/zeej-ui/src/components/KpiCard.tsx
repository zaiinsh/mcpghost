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
export function TrendBadge({ trend, invert = false }: { trend: Trend; invert?: boolean }) {
  const up = trend.value >= 0;
  const good = invert ? !up : up;
  const cls = trend.value === 0 ? "zeej-trend-flat" : good ? "zeej-trend-up" : "zeej-trend-down";
  const arrow = trend.value > 0 ? "↗" : trend.value < 0 ? "↘" : "→";
  return (
    <span className={`zeej-trend ${cls}`}>
      {arrow} {up && trend.value > 0 ? "+" : ""}
      {trend.value}% <span style={{ fontWeight: 400, opacity: 0.85 }}>{trend.period}</span>
    </span>
  );
}

function sparkPath(points: number[], w = 220, h = 36): string {
  if (points.length < 2) return "";
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const range = max - min || 1;
  const step = w / (points.length - 1);
  const xy = points.map((p, i) => [i * step, h - 3 - ((p - min) / range) * (h - 6)] as const);
  let d = `M ${xy[0]?.[0] ?? 0} ${xy[0]?.[1] ?? h}`;
  for (let i = 1; i < xy.length; i++) {
    const [x0, y0] = xy[i - 1] ?? [0, h];
    const [x1, y1] = xy[i] ?? [0, h];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

/**
 * KPI card: 11px uppercase label + large bold tabular value + trend badge
 * + optional sparkline. Used by all three apps' KPI header rows.
 */
export function KpiCard({ label, value, accentValue = false, sub, trend, sparkline, icon }: KpiCardProps) {
  return (
    <div className="zeej-card">
      <div className="zeej-label zeej-kpi-label">
        {icon ? <span style={{ marginRight: 6 }}>{icon}</span> : null}
        {label}
      </div>
      <div>
        <span className={`zeej-kpi-value ${accentValue ? "zeej-kpi-value-accent" : ""}`}>{value}</span>
        {trend ? <TrendBadge trend={trend} /> : null}
      </div>
      {sub ? <div className="zeej-kpi-sub">{sub}</div> : null}
      {sparkline && sparkline.length > 1 ? (
        <svg className="zeej-spark" width="100%" height="36" viewBox="0 0 220 36" preserveAspectRatio="none" aria-hidden>
          <defs>
            <linearGradient id="zeej-spark-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A90E2" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#4A90E2" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${sparkPath(sparkline)} L 220 36 L 0 36 Z`} fill="url(#zeej-spark-fill)" />
          <path d={sparkPath(sparkline)} fill="none" stroke="#2563EB" strokeWidth="1.5" />
        </svg>
      ) : null}
    </div>
  );
}
