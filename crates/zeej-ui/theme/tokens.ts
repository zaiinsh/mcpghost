/**
 * zeej-ui tokens — TypeScript mirror of theme/tokens.css.
 * The CSS file is the source of truth for rendering; this object is for
 * code that needs token values (canvas/SVG colours, chart gradients).
 * If a token changes, change BOTH files. No per-app overrides.
 */

export const tokens = {
  accent: "#2563EB",
  accentSky: "#4A90E2",
  accentSoft: "#DBEAFE",
  accentInk: "#1D4ED8",
  bgBase: "#E3EDFB",
  surface: "rgba(255, 255, 255, 0.78)",
  surfaceSolid: "#FFFFFF",
  surfaceTint: "rgba(219, 234, 254, 0.55)",
  border: "rgba(15, 23, 42, 0.09)",
  borderStrong: "rgba(15, 23, 42, 0.16)",
  ink: "#0F172A",
  inkSoft: "#334155",
  muted: "#64748B",
  faint: "#94A3B8",
  red: "#DC2626",
  redSoft: "#FEE2E2",
  redInk: "#991B1B",
  amber: "#D97706",
  amberSoft: "#FEF3C7",
  amberInk: "#92400E",
  green: "#16A34A",
  greenSoft: "#DCFCE7",
  greenInk: "#166534",
  blueSoft: "#DBEAFE",
  terminal: {
    bg: "#0F172A",
    ink: "#E2E8F0",
    info: "#7DD3FC",
    warn: "#FBBF24",
    error: "#F87171",
    success: "#4ADE80",
  },
  type: {
    title: 22,
    cardHeader: 15,
    body: 13,
    label: 11,
    kpi: 32,
    labelLetterSpacing: "0.08em",
  },
  spacing: { grid: 8, cardGap: 16, cardPad: 16, cardPadLg: 20 },
  radius: { card: 8, inner: 6, pill: 999 },
  button: { height: 32, heightLg: 36, padX: 14 },
  font: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  fontMono:
    'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace',
} as const;

export type ZeejTokens = typeof tokens;

/** CSS variable name for a token key, e.g. cssVar("accent") → "var(--zeej-accent)". */
export function cssVar(name: keyof Omit<typeof tokens, "terminal" | "type" | "spacing" | "radius" | "button" | "font" | "fontMono">): string {
  const map: Record<string, string> = {
    accent: "--zeej-accent",
    accentSky: "--zeej-accent-sky",
    accentSoft: "--zeej-accent-soft",
    accentInk: "--zeej-accent-ink",
    bgBase: "--zeej-bg-base",
    surface: "--zeej-surface",
    surfaceSolid: "--zeej-surface-solid",
    surfaceTint: "--zeej-surface-tint",
    border: "--zeej-border",
    borderStrong: "--zeej-border-strong",
    ink: "--zeej-ink",
    inkSoft: "--zeej-ink-soft",
    muted: "--zeej-muted",
    faint: "--zeej-faint",
    red: "--zeej-red",
    redSoft: "--zeej-red-soft",
    redInk: "--zeej-red-ink",
    amber: "--zeej-amber",
    amberSoft: "--zeej-amber-soft",
    amberInk: "--zeej-amber-ink",
    green: "--zeej-green",
    greenSoft: "--zeej-green-soft",
    greenInk: "--zeej-green-ink",
    blueSoft: "--zeej-blue-soft",
  };
  return `var(${map[name] ?? "--zeej-ink"})`;
}
