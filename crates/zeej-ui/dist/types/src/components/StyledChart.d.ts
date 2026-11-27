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
export declare function compactNumber(v: number): string;
/**
 * Smooth SVG area/line chart, one accent series: gradient fill under the
 * curve, ultra-subtle dashed gridlines, clean axis labels (1.2k, not 1200),
 * hover tooltip in a floating dark badge with the exact value.
 */
export declare function StyledChart({ data, height, accent, formatValue, formatTooltip, area, }: StyledChartProps): import("react").JSX.Element | null;
