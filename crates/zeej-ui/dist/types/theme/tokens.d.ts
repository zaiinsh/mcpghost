/**
 * zeej-ui tokens — TypeScript mirror of theme/tokens.css.
 * The CSS file is the source of truth for rendering; this object is for
 * code that needs token values (canvas/SVG colours, chart gradients).
 * If a token changes, change BOTH files. No per-app overrides.
 */
export declare const tokens: {
    readonly accent: "#2563EB";
    readonly accentSky: "#4A90E2";
    readonly accentSoft: "#DBEAFE";
    readonly accentInk: "#1D4ED8";
    readonly bgBase: "#E3EDFB";
    readonly surface: "rgba(255, 255, 255, 0.78)";
    readonly surfaceSolid: "#FFFFFF";
    readonly surfaceTint: "rgba(219, 234, 254, 0.55)";
    readonly border: "rgba(15, 23, 42, 0.09)";
    readonly borderStrong: "rgba(15, 23, 42, 0.16)";
    readonly ink: "#0F172A";
    readonly inkSoft: "#334155";
    readonly muted: "#64748B";
    readonly faint: "#94A3B8";
    readonly red: "#DC2626";
    readonly redSoft: "#FEE2E2";
    readonly redInk: "#991B1B";
    readonly amber: "#D97706";
    readonly amberSoft: "#FEF3C7";
    readonly amberInk: "#92400E";
    readonly green: "#16A34A";
    readonly greenSoft: "#DCFCE7";
    readonly greenInk: "#166534";
    readonly blueSoft: "#DBEAFE";
    readonly terminal: {
        readonly bg: "#0F172A";
        readonly ink: "#E2E8F0";
        readonly info: "#7DD3FC";
        readonly warn: "#FBBF24";
        readonly error: "#F87171";
        readonly success: "#4ADE80";
    };
    readonly type: {
        readonly title: 22;
        readonly cardHeader: 15;
        readonly body: 13;
        readonly label: 11;
        readonly kpi: 32;
        readonly labelLetterSpacing: "0.08em";
    };
    readonly spacing: {
        readonly grid: 8;
        readonly cardGap: 16;
        readonly cardPad: 16;
        readonly cardPadLg: 20;
    };
    readonly radius: {
        readonly card: 8;
        readonly inner: 6;
        readonly pill: 999;
    };
    readonly button: {
        readonly height: 32;
        readonly heightLg: 36;
        readonly padX: 14;
    };
    readonly font: "\"Inter\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif";
    readonly fontMono: "ui-monospace, \"SF Mono\", \"Cascadia Code\", Menlo, Consolas, monospace";
};
export type ZeejTokens = typeof tokens;
/** CSS variable name for a token key, e.g. cssVar("accent") → "var(--zeej-accent)". */
export declare function cssVar(name: keyof Omit<typeof tokens, "terminal" | "type" | "spacing" | "radius" | "button" | "font" | "fontMono">): string;
