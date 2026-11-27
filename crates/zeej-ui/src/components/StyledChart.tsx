import { useId, useMemo, useState } from "react";

export interface ChartPoint {
  label: string;
  value: number;
}

export interface StyledChartProps {
  data: ChartPoint[];
  /** chart height in px (default 180) */
  height?: number;
  /** accent colour (default #2563EB) */
  accent?: string;
  /** format a value for the tooltip / axis, e.g. v => `${v}%` */
  formatValue?: (v: number) => string;
  /** tooltip label, e.g. "Nov 13 · 92 · +4.2%" — defaults to label + value */
  formatTooltip?: (p: ChartPoint) => string;
  /** show the filled area under the curve (default true) */
  area?: boolean;
}

/** Compact axis numbers: 1200 → "1.2k", 28300 → "28.3k". */
export function compactNumber(v: number): string {
  if (Math.abs(v) >= 1000) {
    const s = (v / 1000).toFixed(1).replace(/\.0$/, "");
    return `${s}k`;
  }
  return String(Math.round(v));
}

function smoothPath(pts: Array<readonly [number, number]>): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) {
    const [x, y] = pts[0] ?? [0, 0];
    return `M ${x} ${y}`;
  }
  let d = `M ${pts[0]?.[0] ?? 0} ${pts[0]?.[1] ?? 0}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1] ?? [0, 0];
    const [x1, y1] = pts[i] ?? [0, 0];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

/**
 * Smooth SVG area/line chart, one accent series: gradient fill under the
 * curve, ultra-subtle dashed gridlines, clean axis labels (1.2k, not 1200),
 * hover tooltip in a floating dark badge with the exact value.
 */
export function StyledChart({
  data,
  height = 180,
  accent = "#2563EB",
  formatValue = compactNumber,
  formatTooltip,
  area = true,
}: StyledChartProps) {
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [hover, setHover] = useState<number | null>(null);

  const W = 640;
  const H = height;
  const padL = 44;
  const padR = 12;
  const padT = 12;
  const padB = 28;

  const { pts, yTicks, xStep } = useMemo(() => {
    const values = data.map((d) => d.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const span = max - min || 1;
    const top = max + span * 0.12;
    const bottom = Math.min(min - span * 0.08, 0);
    const y = (v: number) => padT + ((top - v) / (top - bottom)) * (H - padT - padB);
    const xStep = data.length > 1 ? (W - padL - padR) / (data.length - 1) : 0;
    const pts = data.map((d, i) => [padL + i * xStep, y(d.value)] as const);
    const ticks = [0.25, 0.5, 0.75, 1].map((f) => bottom + (top - bottom) * f);
    return { pts, yTicks: ticks, xStep };
  }, [data, H]);

  if (data.length === 0) return null;

  const line = smoothPath(pts);
  const areaPath = `${line} L ${padL + (data.length - 1) * xStep} ${H - padB} L ${padL} ${H - padB} Z`;
  const hovered = hover !== null ? data[hover] : undefined;
  const hoverPt = hover !== null ? pts[hover] : undefined;

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.round((x - padL) / (xStep || 1));
    setHover(Math.max(0, Math.min(data.length - 1, idx)));
  };

  return (
    <div className="zeej-chart">
      {hovered && hoverPt ? (
        <div className="zeej-tooltip" style={{ left: `${(hoverPt[0] / W) * 100}%`, top: `${(hoverPt[1] / H) * 100}%` }}>
          {formatTooltip ? formatTooltip(hovered) : `${hovered.label} · ${formatValue(hovered.value)}`}
        </div>
      ) : null}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="Trend chart"
      >
        <defs>
          <linearGradient id={`zeej-fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.35" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {yTicks.map((t) => {
          const values = data.map((d) => d.value);
          const max = Math.max(...values, 1);
          const min = Math.min(...values, 0);
          const span = max - min || 1;
          const top = max + span * 0.12;
          const bottom = Math.min(min - span * 0.08, 0);
          const y = padT + ((top - t) / (top - bottom)) * (H - padT - padB);
          return (
            <g key={t}>
              <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#94A3B8" strokeOpacity="0.35" strokeDasharray="4 5" strokeWidth="1" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="zeej-chart-axis">
                {formatValue(t)}
              </text>
            </g>
          );
        })}
        {area ? <path d={areaPath} fill={`url(#zeej-fill-${gid})`} /> : null}
        <path d={line} fill="none" stroke={accent} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {hoverPt ? (
          <>
            <line x1={hoverPt[0]} x2={hoverPt[0]} y1={padT} y2={H - padB} stroke={accent} strokeOpacity="0.4" strokeDasharray="3 3" />
            <circle cx={hoverPt[0]} cy={hoverPt[1]} r="4.5" fill="#fff" stroke={accent} strokeWidth="2" />
          </>
        ) : null}
        {data.map((d, i) => {
          const [x] = pts[i] ?? [0, 0];
          return (
            <text key={d.label} x={x} y={H - 8} textAnchor="middle" className="zeej-chart-axis">
              {d.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
