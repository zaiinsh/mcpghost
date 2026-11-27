import { jsxs as l, jsx as e, Fragment as G } from "react/jsx-runtime";
import { useId as J, useState as C, useMemo as P, useRef as K, useCallback as O, useEffect as T } from "react";
const le = {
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
    success: "#4ADE80"
  },
  type: {
    title: 22,
    cardHeader: 15,
    body: 13,
    label: 11,
    kpi: 32,
    labelLetterSpacing: "0.08em"
  },
  spacing: { grid: 8, cardGap: 16, cardPad: 16, cardPadLg: 20 },
  radius: { card: 8, inner: 6, pill: 999 },
  button: { height: 32, heightLg: 36, padX: 14 },
  font: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  fontMono: 'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace'
};
function re(n) {
  return `var(${{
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
    blueSoft: "--zeej-blue-soft"
  }[n] ?? "--zeej-ink"})`;
}
function H({ placeholder: n = "Search…", showKbd: a = !1, onClear: t, value: i, ...s }) {
  return /* @__PURE__ */ l("label", { className: "zeej-search", children: [
    /* @__PURE__ */ e("span", { className: "zeej-search-icon", "aria-hidden": !0, children: "⌕" }),
    /* @__PURE__ */ e("input", { type: "search", placeholder: n, value: i, ...s }),
    i !== void 0 && i !== "" && t ? /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        onClick: t,
        "aria-label": "Clear search",
        style: { border: "none", background: "transparent", cursor: "pointer", color: "var(--zeej-muted)" },
        children: "✕"
      }
    ) : null,
    a ? /* @__PURE__ */ e("span", { className: "zeej-kbd", children: "⌘K" }) : null
  ] });
}
function ie({
  name: n,
  logo: a = "⬡",
  version: t,
  status: i,
  statusChip: s,
  searchPlaceholder: r,
  onSearch: d,
  actions: o,
  statusBar: m,
  showLockPill: u = !0,
  children: j
}) {
  return /* @__PURE__ */ l("div", { className: "zeej-shell", children: [
    /* @__PURE__ */ l("div", { className: "zeej-window", children: [
      /* @__PURE__ */ l("header", { className: "zeej-header", children: [
        /* @__PURE__ */ l("span", { className: "zeej-chrome", "aria-hidden": !0, children: [
          /* @__PURE__ */ e("span", { className: "zeej-dot zeej-dot-red" }),
          /* @__PURE__ */ e("span", { className: "zeej-dot zeej-dot-amber" }),
          /* @__PURE__ */ e("span", { className: "zeej-dot zeej-dot-green" })
        ] }),
        /* @__PURE__ */ l("div", { className: "zeej-brand", children: [
          typeof a == "string" ? /* @__PURE__ */ e("span", { className: "zeej-logo", "aria-hidden": !0, children: a }) : /* @__PURE__ */ e("span", { className: "zeej-logo-mark", "aria-hidden": !0, children: a }),
          /* @__PURE__ */ l("span", { children: [
            /* @__PURE__ */ e("div", { className: "zeej-brand-name", children: n }),
            /* @__PURE__ */ e("div", { className: "zeej-brand-sub", children: t })
          ] })
        ] }),
        /* @__PURE__ */ e("div", { className: "zeej-header-spacer" }),
        i ? /* @__PURE__ */ e("span", { children: i }) : null,
        s ? /* @__PURE__ */ e("span", { className: "zeej-pill zeej-pill-info", style: { fontSize: 12, padding: "4px 12px" }, children: s }) : null,
        r ? /* @__PURE__ */ e(H, { placeholder: r, showKbd: !0, onChange: (v) => d?.(v.target.value) }) : null,
        o ? /* @__PURE__ */ e("div", { className: "zeej-header-actions", children: o }) : null
      ] }),
      /* @__PURE__ */ e("main", { className: "zeej-body", children: j }),
      m ? /* @__PURE__ */ e("footer", { className: "zeej-statusbar", children: m }) : null
    ] }),
    u ? /* @__PURE__ */ e("div", { className: "zeej-lockpill", children: "🔒 ZEEJ OS · Locked" }) : null
  ] });
}
function se({ size: n = 40 }) {
  return /* @__PURE__ */ e(
    "svg",
    {
      width: n,
      height: n,
      viewBox: "0 0 200 240",
      role: "img",
      "aria-label": "ZEEJ — open padlock",
      style: { display: "block" },
      children: /* @__PURE__ */ l("g", { transform: "rotate(-10 100 140)", children: [
        /* @__PURE__ */ e(
          "path",
          {
            d: "M 70 100 L 70 115 M 70 100 A 30 30 0 0 1 130 100 M 130 100 L 130 88",
            fill: "none",
            stroke: "#2563EB",
            strokeWidth: "11",
            strokeLinecap: "round"
          }
        ),
        /* @__PURE__ */ e("rect", { x: "55", y: "100", width: "90", height: "100", rx: "12", fill: "#0A0E17" }),
        /* @__PURE__ */ e("circle", { cx: "100", cy: "139", r: "8", fill: "#FFFFFF" }),
        /* @__PURE__ */ e("polygon", { points: "95.5,143 104.5,143 103,159 97,159", fill: "#FFFFFF" })
      ] })
    }
  );
}
function A({
  variant: n = "primary",
  size: a = 32,
  icon: t,
  children: i,
  className: s = "",
  ...r
}) {
  return /* @__PURE__ */ l(
    "button",
    {
      type: "button",
      className: `zeej-btn zeej-btn-${n} ${a === 36 ? "zeej-btn-lg" : ""} ${s}`.trim(),
      ...r,
      children: [
        t ? /* @__PURE__ */ e("span", { className: "zeej-btn-icon", "aria-hidden": !0, children: t }) : null,
        i
      ]
    }
  );
}
function ce({
  title: n,
  headerAction: a,
  sub: t,
  hover: i = !1,
  pad: s = 16,
  children: r,
  className: d = "",
  style: o,
  ...m
}) {
  return /* @__PURE__ */ l(
    "div",
    {
      className: `zeej-card ${i ? "zeej-card-hover" : ""} ${d}`.trim(),
      style: { padding: s === 20 ? "var(--zeej-card-pad-lg)" : void 0, ...o },
      ...m,
      children: [
        n || a ? /* @__PURE__ */ l("div", { className: "zeej-card-head", children: [
          /* @__PURE__ */ l("div", { children: [
            n ? /* @__PURE__ */ e("h3", { className: "zeej-card-header", children: n }) : null,
            t ? /* @__PURE__ */ e("p", { className: "zeej-card-sub", children: t }) : null
          ] }),
          a
        ] }) : null,
        r
      ]
    }
  );
}
function Q({ trend: n, invert: a = !1 }) {
  const t = n.value >= 0, i = a ? !t : t, s = n.value === 0 ? "zeej-trend-flat" : i ? "zeej-trend-up" : "zeej-trend-down", r = n.value > 0 ? "↗" : n.value < 0 ? "↘" : "→";
  return /* @__PURE__ */ l("span", { className: `zeej-trend ${s}`, children: [
    r,
    " ",
    t && n.value > 0 ? "+" : "",
    n.value,
    "% ",
    /* @__PURE__ */ e("span", { style: { fontWeight: 400, opacity: 0.85 }, children: n.period })
  ] });
}
function R(n, a = 220, t = 36) {
  if (n.length < 2) return "";
  const i = Math.max(...n, 1), s = Math.min(...n, 0), r = i - s || 1, d = a / (n.length - 1), o = n.map((u, j) => [j * d, t - 3 - (u - s) / r * (t - 6)]);
  let m = `M ${o[0]?.[0] ?? 0} ${o[0]?.[1] ?? t}`;
  for (let u = 1; u < o.length; u++) {
    const [j, v] = o[u - 1] ?? [0, t], [p, f] = o[u] ?? [0, t], N = (j + p) / 2;
    m += ` C ${N} ${v}, ${N} ${f}, ${p} ${f}`;
  }
  return m;
}
function oe({ label: n, value: a, accentValue: t = !1, sub: i, trend: s, sparkline: r, icon: d }) {
  return /* @__PURE__ */ l("div", { className: "zeej-card", children: [
    /* @__PURE__ */ l("div", { className: "zeej-label zeej-kpi-label", children: [
      d ? /* @__PURE__ */ e("span", { style: { marginRight: 6 }, children: d }) : null,
      n
    ] }),
    /* @__PURE__ */ l("div", { children: [
      /* @__PURE__ */ e("span", { className: `zeej-kpi-value ${t ? "zeej-kpi-value-accent" : ""}`, children: a }),
      s ? /* @__PURE__ */ e(Q, { trend: s }) : null
    ] }),
    i ? /* @__PURE__ */ e("div", { className: "zeej-kpi-sub", children: i }) : null,
    r && r.length > 1 ? /* @__PURE__ */ l("svg", { className: "zeej-spark", width: "100%", height: "36", viewBox: "0 0 220 36", preserveAspectRatio: "none", "aria-hidden": !0, children: [
      /* @__PURE__ */ e("defs", { children: /* @__PURE__ */ l("linearGradient", { id: "zeej-spark-fill", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ e("stop", { offset: "0%", stopColor: "#4A90E2", stopOpacity: "0.35" }),
        /* @__PURE__ */ e("stop", { offset: "100%", stopColor: "#4A90E2", stopOpacity: "0" })
      ] }) }),
      /* @__PURE__ */ e("path", { d: `${R(r)} L 220 36 L 0 36 Z`, fill: "url(#zeej-spark-fill)" }),
      /* @__PURE__ */ e("path", { d: R(r), fill: "none", stroke: "#2563EB", strokeWidth: "1.5" })
    ] }) : null
  ] });
}
function V(n) {
  return Math.abs(n) >= 1e3 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, "")}k` : String(Math.round(n));
}
function X(n) {
  if (n.length === 0) return "";
  if (n.length === 1) {
    const [t, i] = n[0] ?? [0, 0];
    return `M ${t} ${i}`;
  }
  let a = `M ${n[0]?.[0] ?? 0} ${n[0]?.[1] ?? 0}`;
  for (let t = 1; t < n.length; t++) {
    const [i, s] = n[t - 1] ?? [0, 0], [r, d] = n[t] ?? [0, 0], o = (i + r) / 2;
    a += ` C ${o} ${s}, ${o} ${d}, ${r} ${d}`;
  }
  return a;
}
function de({
  data: n,
  height: a = 180,
  accent: t = "#2563EB",
  formatValue: i = V,
  formatTooltip: s,
  area: r = !0
}) {
  const d = J().replace(/[^a-zA-Z0-9]/g, ""), [o, m] = C(null), u = 640, j = a, v = 44, p = 12, f = 12, N = 28, { pts: c, yTicks: w, xStep: g } = P(() => {
    const h = n.map((S) => S.value), z = Math.max(...h, 1), y = Math.min(...h, 0), k = z - y || 1, F = z + k * 0.12, M = Math.min(y - k * 0.08, 0), L = (S) => f + (F - S) / (F - M) * (j - f - N), B = n.length > 1 ? (u - v - p) / (n.length - 1) : 0, D = n.map((S, q) => [v + q * B, L(S.value)]), Z = [0.25, 0.5, 0.75, 1].map((S) => M + (F - M) * S);
    return { pts: D, yTicks: Z, xStep: B };
  }, [n, j]);
  if (n.length === 0) return null;
  const b = X(c), E = `${b} L ${v + (n.length - 1) * g} ${j - N} L ${v} ${j - N} Z`, x = o !== null ? n[o] : void 0, $ = o !== null ? c[o] : void 0, I = (h) => {
    const z = h.currentTarget.getBoundingClientRect(), y = (h.clientX - z.left) / z.width * u, k = Math.round((y - v) / (g || 1));
    m(Math.max(0, Math.min(n.length - 1, k)));
  };
  return /* @__PURE__ */ l("div", { className: "zeej-chart", children: [
    x && $ ? /* @__PURE__ */ e("div", { className: "zeej-tooltip", style: { left: `${$[0] / u * 100}%`, top: `${$[1] / j * 100}%` }, children: s ? s(x) : `${x.label} · ${i(x.value)}` }) : null,
    /* @__PURE__ */ l(
      "svg",
      {
        viewBox: `0 0 ${u} ${j}`,
        onMouseMove: I,
        onMouseLeave: () => m(null),
        role: "img",
        "aria-label": "Trend chart",
        children: [
          /* @__PURE__ */ e("defs", { children: /* @__PURE__ */ l("linearGradient", { id: `zeej-fill-${d}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ e("stop", { offset: "0%", stopColor: t, stopOpacity: "0.35" }),
            /* @__PURE__ */ e("stop", { offset: "100%", stopColor: t, stopOpacity: "0.02" })
          ] }) }),
          w.map((h) => {
            const z = n.map((D) => D.value), y = Math.max(...z, 1), k = Math.min(...z, 0), F = y - k || 1, M = y + F * 0.12, L = Math.min(k - F * 0.08, 0), B = f + (M - h) / (M - L) * (j - f - N);
            return /* @__PURE__ */ l("g", { children: [
              /* @__PURE__ */ e("line", { x1: v, x2: u - p, y1: B, y2: B, stroke: "#94A3B8", strokeOpacity: "0.35", strokeDasharray: "4 5", strokeWidth: "1" }),
              /* @__PURE__ */ e("text", { x: v - 8, y: B + 4, textAnchor: "end", className: "zeej-chart-axis", children: i(h) })
            ] }, h);
          }),
          r ? /* @__PURE__ */ e("path", { d: E, fill: `url(#zeej-fill-${d})` }) : null,
          /* @__PURE__ */ e("path", { d: b, fill: "none", stroke: t, strokeWidth: "2", strokeLinejoin: "round", strokeLinecap: "round" }),
          $ ? /* @__PURE__ */ l(G, { children: [
            /* @__PURE__ */ e("line", { x1: $[0], x2: $[0], y1: f, y2: j - N, stroke: t, strokeOpacity: "0.4", strokeDasharray: "3 3" }),
            /* @__PURE__ */ e("circle", { cx: $[0], cy: $[1], r: "4.5", fill: "#fff", stroke: t, strokeWidth: "2" })
          ] }) : null,
          n.map((h, z) => {
            const [y] = c[z] ?? [0, 0];
            return /* @__PURE__ */ e("text", { x: y, y: j - 8, textAnchor: "middle", className: "zeej-chart-axis", children: h.label }, h.label);
          })
        ]
      }
    )
  ] });
}
function U({ tone: n, label: a, dot: t = !0 }) {
  return /* @__PURE__ */ l("span", { className: `zeej-pill zeej-pill-${n}`, children: [
    t ? /* @__PURE__ */ e("span", { className: "zeej-pill-dot", "aria-hidden": !0 }) : null,
    a
  ] });
}
function he(n) {
  return n >= 70 ? "critical" : n >= 50 ? "high" : n >= 30 ? "medium" : "low";
}
function ue(n) {
  return n >= 70 ? "Critical" : n >= 50 ? "High" : n >= 30 ? "Medium" : "Low";
}
function me({
  icon: n,
  name: a,
  sub: t,
  pill: i,
  value: s,
  valueAccent: r = !1,
  dotColor: d,
  onClick: o,
  selected: m = !1
}) {
  return /* @__PURE__ */ l(
    "div",
    {
      className: `zeej-row ${o ? "zeej-row-clickable" : ""} ${m ? "zeej-row-selected" : ""}`,
      onClick: o,
      role: o ? "button" : void 0,
      tabIndex: o ? 0 : void 0,
      onKeyDown: o ? (u) => {
        u.key === "Enter" && o();
      } : void 0,
      children: [
        d ? /* @__PURE__ */ e("span", { className: "zeej-dot-status", style: { background: d }, "aria-hidden": !0 }) : null,
        n ? /* @__PURE__ */ e("span", { className: "zeej-row-icon", "aria-hidden": !0, children: n }) : null,
        /* @__PURE__ */ l("div", { className: "zeej-row-main", children: [
          /* @__PURE__ */ e("div", { className: "zeej-row-name", children: a }),
          t ? /* @__PURE__ */ e("div", { className: "zeej-row-sub", children: t }) : null
        ] }),
        /* @__PURE__ */ l("div", { className: "zeej-row-right", children: [
          i ? /* @__PURE__ */ e(U, { tone: i.tone, label: i.label }) : null,
          s !== void 0 ? /* @__PURE__ */ e("span", { className: `zeej-row-num ${r ? "zeej-row-num-accent" : ""}`, children: s }) : null
        ] })
      ]
    }
  );
}
function _({ chips: n, active: a, onToggle: t, single: i = !1 }) {
  return /* @__PURE__ */ e("div", { className: "zeej-chips", role: "group", "aria-label": "Filters", children: n.map((s) => {
    const r = a.includes(s.id);
    return /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        className: `zeej-chip ${r ? "zeej-chip-active" : ""}`,
        "aria-pressed": r,
        onClick: () => t(s.id),
        children: s.label
      },
      s.id
    );
  }) });
}
function Y(n, a, t = !1) {
  return t ? n.includes(a) ? [] : [a] : n.includes(a) ? n.filter((i) => i !== a) : [...n, a];
}
function pe({
  columns: n,
  rows: a,
  rowKey: t,
  filters: i = [],
  searchPlaceholder: s = "Search…",
  pageSize: r = 8,
  rowActions: d,
  emptyLabel: o = "No rows match the current filters."
}) {
  const [m, u] = C(""), [j, v] = C([]), [p, f] = C(null), [N, c] = C(1), [w, g] = C(0), b = P(() => {
    let h = a;
    if (m.trim()) {
      const z = m.trim().toLowerCase();
      h = h.filter(
        (y) => n.some((k) => (k.text ? k.text(y) : String(k.render(y) ?? "")).toLowerCase().includes(z))
      );
    }
    for (const z of j) {
      const y = i.find((k) => k.id === z);
      y && (h = h.filter((k) => y.match(k)));
    }
    if (p) {
      const z = n.find((y) => y.key === p);
      z?.text && (h = [...h].sort((y, k) => {
        const F = z.text?.(y) ?? "", M = z.text?.(k) ?? "", L = Number(F), B = Number(M);
        return (!Number.isNaN(L) && !Number.isNaN(B) ? L - B : F.localeCompare(M)) * N;
      }));
    }
    return h;
  }, [a, m, j, i, n, p, N]), E = Math.max(1, Math.ceil(b.length / r)), x = Math.min(w, E - 1), $ = b.slice(x * r, x * r + r), I = (h) => {
    h.sortable && (p === h.key ? c((z) => z === 1 ? -1 : 1) : (f(h.key), c(1)), g(0));
  };
  return /* @__PURE__ */ l("div", { children: [
    /* @__PURE__ */ l("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }, children: [
      /* @__PURE__ */ e(
        H,
        {
          placeholder: s,
          value: m,
          onChange: (h) => {
            u(h.target.value), g(0);
          },
          onClear: () => u("")
        }
      ),
      i.length > 0 ? /* @__PURE__ */ e(
        _,
        {
          chips: i.map((h) => ({ id: h.id, label: h.label })),
          active: j,
          onToggle: (h) => {
            v((z) => Y(z, h)), g(0);
          }
        }
      ) : null
    ] }),
    /* @__PURE__ */ e("div", { className: "zeej-table-wrap", children: /* @__PURE__ */ l("table", { className: "zeej-table", children: [
      /* @__PURE__ */ e("thead", { children: /* @__PURE__ */ l("tr", { children: [
        n.map((h) => /* @__PURE__ */ l(
          "th",
          {
            className: `${h.sortable ? "zeej-sortable" : ""} ${h.numeric ? "num" : ""}`,
            onClick: () => I(h),
            children: [
              h.label,
              p === h.key ? N === 1 ? " ▲" : " ▼" : ""
            ]
          },
          h.key
        )),
        d ? /* @__PURE__ */ e("th", { style: { textAlign: "right" }, children: "Actions" }) : null
      ] }) }),
      /* @__PURE__ */ l("tbody", { children: [
        $.map((h) => /* @__PURE__ */ l("tr", { children: [
          n.map((z) => /* @__PURE__ */ e("td", { className: z.numeric ? "num" : "", children: z.render(h) }, z.key)),
          d ? /* @__PURE__ */ e("td", { children: /* @__PURE__ */ e("span", { className: "zeej-row-actions", children: d(h) }) }) : null
        ] }, t(h))),
        $.length === 0 ? /* @__PURE__ */ e("tr", { children: /* @__PURE__ */ e("td", { colSpan: n.length + (d ? 1 : 0), style: { textAlign: "center", color: "var(--zeej-muted)", padding: 24 }, children: o }) }) : null
      ] })
    ] }) }),
    /* @__PURE__ */ l("div", { className: "zeej-pagination", children: [
      /* @__PURE__ */ l("span", { className: "zeej-num", children: [
        b.length === 0 ? 0 : x * r + 1,
        "–",
        Math.min(b.length, (x + 1) * r),
        " of ",
        b.length
      ] }),
      /* @__PURE__ */ e("button", { type: "button", className: "zeej-mini-btn", disabled: x === 0, onClick: () => g(x - 1), children: "‹ Prev" }),
      /* @__PURE__ */ e("button", { type: "button", className: "zeej-mini-btn", disabled: x >= E - 1, onClick: () => g(x + 1), children: "Next ›" })
    ] })
  ] });
}
function fe({ items: n, onToggle: a, onRescan: t, rescanLabel: i = "Re-scan to confirm" }) {
  const s = n.filter((r) => r.done).length;
  return /* @__PURE__ */ l("div", { children: [
    /* @__PURE__ */ l("div", { className: "zeej-label", style: { marginBottom: 4 }, children: [
      s,
      " of ",
      n.length,
      " applied"
    ] }),
    n.map((r) => /* @__PURE__ */ l(
      "div",
      {
        className: `zeej-check ${r.done ? "zeej-check-done" : ""}`,
        onClick: () => a(r.id),
        role: "checkbox",
        "aria-checked": r.done,
        tabIndex: 0,
        onKeyDown: (d) => {
          (d.key === "Enter" || d.key === " ") && (d.preventDefault(), a(r.id));
        },
        children: [
          /* @__PURE__ */ e("span", { className: "zeej-check-box", "aria-hidden": !0, children: r.done ? "✓" : "" }),
          /* @__PURE__ */ l("span", { children: [
            /* @__PURE__ */ e("span", { className: "zeej-check-label", children: r.label }),
            r.note ? /* @__PURE__ */ e("div", { className: "zeej-check-note", children: r.note }) : null
          ] })
        ]
      },
      r.id
    )),
    t ? /* @__PURE__ */ l("button", { type: "button", className: "zeej-mini-btn", style: { marginTop: 10 }, onClick: t, children: [
      "⟳ ",
      i
    ] }) : null
  ] });
}
function je({
  outcome: n,
  outcomeTone: a = "success",
  policy: t,
  sessionId: i,
  fileName: s,
  sha256: r,
  sizeLabel: d,
  onDownload: o,
  children: m
}) {
  const u = r.length > 12 ? `${r.slice(0, 5)}…${r.slice(-4)}` : r;
  return /* @__PURE__ */ l("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
    /* @__PURE__ */ l("div", { className: `zeej-banner zeej-banner-${a}`, children: [
      /* @__PURE__ */ e("span", { "aria-hidden": !0, children: a === "success" ? "●" : a === "danger" ? "▲" : "●" }),
      n,
      t ? /* @__PURE__ */ l("span", { style: { fontWeight: 400, opacity: 0.85 }, children: [
        "· ",
        t
      ] }) : null
    ] }),
    /* @__PURE__ */ l("div", { className: "zeej-evidence-file", children: [
      /* @__PURE__ */ e("span", { style: { fontSize: 18 }, "aria-hidden": !0, children: "📎" }),
      /* @__PURE__ */ l("div", { style: { flex: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ e("div", { className: "mono zeej-mono", children: s }),
        /* @__PURE__ */ l("div", { className: "meta zeej-num", children: [
          "SHA-256: ",
          u,
          " · ",
          d
        ] }),
        /* @__PURE__ */ l("div", { className: "meta zeej-mono", children: [
          "Session: ",
          i
        ] })
      ] }),
      o ? /* @__PURE__ */ e(A, { variant: "ghost", size: 32, icon: "↓", onClick: o, children: "Download Evidence" }) : null
    ] }),
    m
  ] });
}
function ze({ lines: n, actions: a = !0, title: t }) {
  const [i, s] = C(!1), r = n.map((m) => `${m.time} ${m.level} ${m.message}`).join(`
`);
  return /* @__PURE__ */ l("div", { children: [
    t || a ? /* @__PURE__ */ l("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }, children: [
      t ? /* @__PURE__ */ e("span", { className: "zeej-label", children: t }) : /* @__PURE__ */ e("span", {}),
      a ? /* @__PURE__ */ l("span", { style: { display: "flex", gap: 6 }, children: [
        /* @__PURE__ */ e(A, { variant: "ghost", size: 32, onClick: async () => {
          try {
            await navigator.clipboard.writeText(r), s(!0), setTimeout(() => s(!1), 1500);
          } catch {
            s(!1);
          }
        }, children: i ? "Copied ✓" : "Copy" }),
        /* @__PURE__ */ e(A, { variant: "ghost", size: 32, icon: "↓", onClick: () => {
          const m = new Blob([r], { type: "text/plain" }), u = URL.createObjectURL(m), j = document.createElement("a");
          j.href = u, j.download = "replay-log.txt", j.click(), URL.revokeObjectURL(u);
        }, children: "Download" })
      ] }) : null
    ] }) : null,
    /* @__PURE__ */ l("div", { className: "zeej-term", role: "log", "aria-label": "Replay log", children: [
      n.map((m, u) => /* @__PURE__ */ l("div", { className: "zeej-term-line", children: [
        /* @__PURE__ */ e("span", { className: "zeej-term-ts", children: m.time }),
        /* @__PURE__ */ e("span", { className: `zeej-term-level zeej-term-${m.level.toLowerCase()}`, children: m.level }),
        /* @__PURE__ */ e("span", { children: m.message })
      ] }, u)),
      n.length === 0 ? /* @__PURE__ */ e("div", { className: "zeej-term-line", children: "No log lines yet." }) : null
    ] })
  ] });
}
function ve({ beforeTitle: n, afterTitle: a, before: t, after: i, note: s }) {
  return /* @__PURE__ */ l("div", { children: [
    /* @__PURE__ */ l("div", { className: "zeej-diff", children: [
      /* @__PURE__ */ l("div", { className: "zeej-diff-col zeej-diff-before", children: [
        /* @__PURE__ */ e("h4", { children: n }),
        t.map((r, d) => /* @__PURE__ */ e("div", { children: r }, d))
      ] }),
      /* @__PURE__ */ l("div", { className: "zeej-diff-col zeej-diff-after", children: [
        /* @__PURE__ */ e("h4", { children: a }),
        i.map((r, d) => /* @__PURE__ */ e("div", { children: r }, d))
      ] })
    ] }),
    s ? /* @__PURE__ */ e("p", { style: { fontSize: 12, color: "var(--zeej-muted)", margin: "8px 0 0" }, children: s }) : null
  ] });
}
function ye({ icon: n = "○", title: a, description: t, actionLabel: i, onAction: s }) {
  return /* @__PURE__ */ l("div", { className: "zeej-empty", children: [
    /* @__PURE__ */ e("div", { className: "zeej-empty-icon", "aria-hidden": !0, children: n }),
    /* @__PURE__ */ e("div", { className: "zeej-empty-title", children: a }),
    t ? /* @__PURE__ */ e("div", { style: { fontSize: 13, marginBottom: 12 }, children: t }) : null,
    i && s ? /* @__PURE__ */ e(A, { variant: "primary", size: 32, onClick: s, children: i }) : null
  ] });
}
function W({ width: n = "100%", height: a = 14, radius: t = 6 }) {
  return /* @__PURE__ */ e("div", { className: "zeej-skeleton", style: { width: n, height: a, borderRadius: t }, "aria-hidden": !0 });
}
function ge({ lines: n = 3 }) {
  return /* @__PURE__ */ l("div", { className: "zeej-card", "aria-label": "Loading", children: [
    /* @__PURE__ */ e(W, { width: "45%", height: 16 }),
    /* @__PURE__ */ e("div", { style: { display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }, children: Array.from({ length: n }).map((a, t) => /* @__PURE__ */ e(W, { width: t === n - 1 ? "70%" : "100%", height: 12 }, t)) })
  ] });
}
function ee({ toast: n, onDismiss: a }) {
  const t = n.tone === "success" ? "✓" : n.tone === "error" ? "✕" : "ℹ";
  return /* @__PURE__ */ l("div", { className: `zeej-toast zeej-toast-${n.tone}`, role: "status", children: [
    /* @__PURE__ */ e("span", { "aria-hidden": !0, children: t }),
    /* @__PURE__ */ e("span", { style: { flex: 1 }, children: n.message }),
    a ? /* @__PURE__ */ e(
      "button",
      {
        type: "button",
        onClick: () => a(n.id),
        "aria-label": "Dismiss",
        style: { border: "none", background: "transparent", color: "#94A3B8", cursor: "pointer" },
        children: "✕"
      }
    ) : null
  ] });
}
function be({ toasts: n, onDismiss: a }) {
  return n.length === 0 ? null : /* @__PURE__ */ e("div", { className: "zeej-toasts", children: n.map((t) => /* @__PURE__ */ e(ee, { toast: t, onDismiss: a }, t.id)) });
}
function Ne() {
  const [n, a] = C([]), t = K(1), i = O((r) => {
    a((d) => d.filter((o) => o.id !== r));
  }, []), s = O(
    (r, d) => {
      const o = t.current++;
      a((m) => [...m, { id: o, tone: r, message: d }]), setTimeout(() => i(o), 4500);
    },
    [i]
  );
  return {
    toasts: n,
    push: s,
    dismiss: i,
    success: (r) => s("success", r),
    error: (r) => s("error", r),
    info: (r) => s("info", r)
  };
}
function ke({ items: n, open: a, onClose: t, placeholder: i = "Type a command or search…" }) {
  const [s, r] = C(""), [d, o] = C(0), m = K(null), u = P(() => {
    const p = s.trim().toLowerCase();
    return p ? n.filter(
      (f) => f.label.toLowerCase().includes(p) || f.group.toLowerCase().includes(p)
    ) : n;
  }, [n, s]);
  if (T(() => {
    a && (r(""), o(0), setTimeout(() => m.current?.focus(), 0));
  }, [a]), T(() => {
    d >= u.length && o(0);
  }, [d, u.length]), !a) return null;
  const j = Array.from(new Set(u.map((p) => p.group))), v = (p) => {
    t(), p.run();
  };
  return /* @__PURE__ */ e("div", { className: "zeej-palette-overlay", onClick: t, role: "dialog", "aria-modal": "true", "aria-label": "Command palette", children: /* @__PURE__ */ l("div", { className: "zeej-palette", onClick: (p) => p.stopPropagation(), children: [
    /* @__PURE__ */ l("div", { className: "zeej-palette-input", children: [
      /* @__PURE__ */ e("span", { "aria-hidden": !0, children: "⌕" }),
      /* @__PURE__ */ e(
        "input",
        {
          ref: m,
          value: s,
          onChange: (p) => {
            r(p.target.value), o(0);
          },
          onKeyDown: (p) => {
            if (p.key === "Escape" && t(), p.key === "ArrowDown" && (p.preventDefault(), o((f) => Math.min(u.length - 1, f + 1))), p.key === "ArrowUp" && (p.preventDefault(), o((f) => Math.max(0, f - 1))), p.key === "Enter") {
              const f = u[d];
              f && v(f);
            }
          },
          placeholder: i
        }
      ),
      /* @__PURE__ */ e("span", { className: "zeej-kbd", children: "ESC" })
    ] }),
    /* @__PURE__ */ l("div", { className: "zeej-palette-list", children: [
      u.length === 0 ? /* @__PURE__ */ e("div", { style: { padding: 16, color: "var(--zeej-muted)", fontSize: 13 }, children: "No matching commands." }) : null,
      j.map((p) => /* @__PURE__ */ l("div", { children: [
        /* @__PURE__ */ e("div", { className: "zeej-palette-group", children: p }),
        u.filter((f) => f.group === p).map((f) => {
          const N = u.indexOf(f);
          return /* @__PURE__ */ l(
            "div",
            {
              className: `zeej-palette-item ${N === d ? "zeej-palette-item-active" : ""}`,
              onMouseEnter: () => o(N),
              onClick: () => v(f),
              children: [
                /* @__PURE__ */ e("span", { "aria-hidden": !0, children: f.icon ?? "›" }),
                /* @__PURE__ */ e("span", { children: f.label }),
                f.hint ? /* @__PURE__ */ e("span", { className: "hint", children: f.hint }) : null
              ]
            },
            f.id
          );
        })
      ] }, p))
    ] })
  ] }) });
}
function xe() {
  const [n, a] = C(!1);
  return T(() => {
    const t = (i) => {
      (i.metaKey || i.ctrlKey) && i.key.toLowerCase() === "k" && (i.preventDefault(), a((s) => !s));
    };
    return window.addEventListener("keydown", t), () => window.removeEventListener("keydown", t);
  }, []), [n, a];
}
const ne = {
  agent: "👤",
  tool: "🔧",
  data: "🗄",
  credential: "🔑",
  target: "🛡"
};
function we({ nodes: n, edges: a, selectedId: t, onSelect: i, height: s = 360 }) {
  const [r, d] = C(1), [o, m] = C(null), u = new Map(n.map((c) => [c.id, c])), j = 132, v = 34, p = (c) => o !== null && (c.from === o || c.to === o), f = (c, w) => {
    const g = c.x + j / 2, b = c.y + v / 2, E = w.x + j / 2, x = w.y + v / 2, $ = (g + E) / 2;
    return `M ${g} ${b} C ${$} ${b}, ${$} ${x}, ${E} ${x}`;
  }, N = a.filter((c) => c.critical).length;
  return /* @__PURE__ */ l("div", { className: "zeej-graph", style: { height: s }, children: [
    /* @__PURE__ */ l(
      "svg",
      {
        viewBox: "0 0 640 360",
        style: { transform: `scale(${r})`, transformOrigin: "center", transition: "transform 0.2s ease" },
        children: [
          a.map((c, w) => {
            const g = u.get(c.from), b = u.get(c.to);
            if (!g || !b) return null;
            const E = c.critical || p(c);
            return /* @__PURE__ */ e(
              "path",
              {
                d: f(g, b),
                fill: "none",
                stroke: E ? "#2563EB" : "#94A3B8",
                strokeWidth: E ? 2.5 : 1.25,
                strokeOpacity: E ? 0.9 : 0.5
              },
              w
            );
          }),
          n.map((c) => /* @__PURE__ */ l(
            "g",
            {
              className: `zeej-graph-node ${c.critical ? "zeej-graph-node-critical" : ""}`,
              transform: `translate(${c.x}, ${c.y})`,
              onClick: () => i?.(c.id),
              onMouseEnter: () => m(c.id),
              onMouseLeave: () => m(null),
              opacity: o !== null && o !== c.id && !a.some((w) => w.from === o && w.to === c.id || w.to === o && w.from === c.id) ? 0.45 : 1,
              children: [
                /* @__PURE__ */ e("rect", { width: j, height: v, rx: 8, style: t === c.id ? { stroke: "#2563EB", strokeWidth: 2.5 } : void 0 }),
                /* @__PURE__ */ l("text", { x: 10, y: c.sub ? 15 : 22, children: [
                  ne[c.kind],
                  " ",
                  c.label
                ] }),
                c.sub ? /* @__PURE__ */ e("text", { x: 10, y: 28, style: { fontSize: 10, fill: "#64748B" }, children: c.sub }) : null
              ]
            },
            c.id
          ))
        ]
      }
    ),
    /* @__PURE__ */ l("div", { className: "zeej-graph-controls", children: [
      /* @__PURE__ */ e("button", { type: "button", className: "zeej-mini-btn", onClick: () => d((c) => Math.min(1.6, +(c + 0.2).toFixed(2))), children: "＋" }),
      /* @__PURE__ */ e("button", { type: "button", className: "zeej-mini-btn", onClick: () => d(1), children: "Fit" }),
      /* @__PURE__ */ e("button", { type: "button", className: "zeej-mini-btn", onClick: () => d((c) => Math.max(0.6, +(c - 0.2).toFixed(2))), children: "－" })
    ] }),
    /* @__PURE__ */ l("svg", { className: "zeej-graph-minimap", width: "120", height: "68", viewBox: "0 0 640 360", "aria-hidden": !0, children: [
      /* @__PURE__ */ e("rect", { x: "0", y: "0", width: "640", height: "360", fill: "#EFF6FF" }),
      a.map((c, w) => {
        const g = u.get(c.from), b = u.get(c.to);
        return !g || !b ? null : /* @__PURE__ */ e("line", { x1: g.x + 66, y1: g.y + 17, x2: b.x + 66, y2: b.y + 17, stroke: c.critical ? "#2563EB" : "#CBD5E1", strokeWidth: c.critical ? 3 : 1.5 }, w);
      }),
      n.map((c) => /* @__PURE__ */ e("circle", { cx: c.x + 66, cy: c.y + 17, r: c.critical ? 7 : 5, fill: c.critical ? "#2563EB" : "#94A3B8" }, c.id))
    ] }),
    /* @__PURE__ */ l("div", { className: "zeej-graph-stats zeej-num", children: [
      a.length,
      " edges · ",
      n.length,
      " nodes · ",
      N,
      " critical hops"
    ] })
  ] });
}
function $e({ stages: n, onSelectStage: a }) {
  return /* @__PURE__ */ e("div", { className: "zeej-flow", children: n.map((t) => /* @__PURE__ */ l(
    "div",
    {
      className: "zeej-flow-stage",
      onClick: () => a?.(t),
      role: a ? "button" : void 0,
      tabIndex: a ? 0 : void 0,
      onKeyDown: a ? (i) => {
        i.key === "Enter" && a(t);
      } : void 0,
      style: a ? { cursor: "pointer" } : void 0,
      children: [
        /* @__PURE__ */ e(U, { tone: t.severity, label: t.severityLabel }),
        /* @__PURE__ */ l("h4", { children: [
          t.step,
          " · ",
          t.title
        ] }),
        /* @__PURE__ */ e("p", { children: t.detail }),
        t.source ? /* @__PURE__ */ l("div", { className: "zeej-flow-meta", children: [
          "Source: ",
          t.source
        ] }) : null,
        t.target ? /* @__PURE__ */ l("div", { className: "zeej-flow-meta", children: [
          "Target: ",
          t.target
        ] }) : null,
        t.meta ? /* @__PURE__ */ e("div", { className: "zeej-flow-meta", children: t.meta }) : null
      ]
    },
    t.step
  )) });
}
function Ce({ header: n, steps: a, confidence: t }) {
  return /* @__PURE__ */ l("div", { className: "zeej-trace", children: [
    /* @__PURE__ */ e("div", { className: "zeej-label", style: { textAlign: "center" }, children: n }),
    a.map((i, s) => /* @__PURE__ */ l("div", { className: "zeej-trace-step", children: [
      /* @__PURE__ */ e("div", { className: "zeej-card-header", style: { marginBottom: 6 }, children: i.title }),
      i.banner ? /* @__PURE__ */ e("div", { className: `zeej-banner zeej-banner-${i.banner.tone}`, style: { marginBottom: 8 }, children: i.banner.text }) : null,
      /* @__PURE__ */ e("div", { style: { fontSize: 13, color: "var(--zeej-ink-soft)" }, children: i.body }),
      i.meta ? /* @__PURE__ */ e("div", { className: "zeej-flow-meta", children: i.meta }) : null
    ] }, s)),
    t ? /* @__PURE__ */ l("div", { className: "zeej-trace-step", children: [
      /* @__PURE__ */ l("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 6 }, children: [
        /* @__PURE__ */ e("span", { className: "zeej-label", children: t.label }),
        /* @__PURE__ */ l("span", { className: "zeej-num", style: { fontWeight: 700, color: "var(--zeej-ink)" }, children: [
          t.value,
          "%"
        ] })
      ] }),
      /* @__PURE__ */ e("div", { className: "zeej-meter", children: /* @__PURE__ */ e("div", { className: "zeej-meter-fill", style: { width: `${Math.max(0, Math.min(100, t.value))}%` } }) })
    ] }) : null
  ] });
}
export {
  ie as AppShell,
  A as Button,
  ce as Card,
  $e as ChainFlow,
  fe as Checklist,
  ke as CommandPalette,
  me as DataRow,
  pe as DataTable,
  ve as DiffView,
  ye as EmptyState,
  je as EvidencePanel,
  _ as FilterChips,
  we as GraphCanvas,
  oe as KpiCard,
  se as PadlockMark,
  H as SearchBar,
  W as Skeleton,
  ge as SkeletonCard,
  U as StatusPill,
  de as StyledChart,
  ze as TerminalLog,
  ee as Toast,
  be as ToastStack,
  Ce as TraceView,
  Q as TrendBadge,
  V as compactNumber,
  re as cssVar,
  ue as riskLabel,
  he as riskTone,
  Y as toggleChip,
  le as tokens,
  xe as useCommandPalette,
  Ne as useToasts
};
