# zeej-ui — shared design system for the ZEEJ tools

One library, three apps. MCPGhost, AgentHound and CorpusRoot all import
their UI and their shared backend commands from here, so the three tools
look and behave like one product family. No per-app reinvention of cards,
charts, pills, projects, evidence packs, or reports.

Design tokens are **locked** (see `theme/tokens.css` + `theme/tokens.ts`,
and `~/workspace/zeej-os/brand/tools-research.md` §5): light blue glass
theme, accent `#2563EB` / `#4A90E2`, light backgrounds, frosted glass,
dark text on light. Type scale 22px Semi-Bold titles / 15px Medium card
headers / 13px Regular body / 11px Uppercase + letter-spacing labels.
Tabular-nums for numbers. 8px grid; cards 16–20px padding, 8px radius,
1px border, 16px gaps. Buttons 32/36px, 14px horizontal padding.
**A per-app token override is forbidden** — if a screen needs a new
token, it goes in the shared file.

## Contents

| Part | Location | What it is |
| --- | --- | --- |
| React library | `src/`, `theme/` | 21 components + design tokens (React 19 + TypeScript) |
| Demo showcase | not vendored in this repo | The monorepo demo page is not included; the library source and build are vendored in full |
| Rust crate | `rust/` (`zeej-ui`) | Shared Tauri command logic: projects, evidence packs, reports |

## React library — how each app imports it

The package is `@zeej/ui` (v0.1.0, private). Each app depends on it by
local path (or via the workspace once the apps are scaffolded):

```json
"dependencies": {
  "@zeej/ui": "file:./crates/zeej-ui",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

Then, in the app entry (e.g. `src/main.tsx`):

```tsx
import "@zeej/ui/style.css";          // bundled component CSS (dist/ui.css)
import "@zeej/ui/theme/tokens.css";   // design tokens (also imported by the lib itself)
import { AppShell, Card, KpiCard, StatusPill } from "@zeej/ui";
import { tokens, cssVar } from "@zeej/ui/theme/tokens";
```

**Import path:** `@zeej/ui` for components, `@zeej/ui/style.css` for the
bundled CSS, `@zeej/ui/theme/tokens` for the TypeScript token object
(canvas/SVG colours, chart gradients) and `cssVar()` helper.

**Theme usage:** the CSS file is the source of truth for rendering; the
TypeScript object mirrors it for code that needs token *values*. If a
token changes, change **both** files. Components read tokens via CSS
variables (`var(--zeej-accent)`, …) — apps never hard-code colours.

**Importing from source during development:** apps import the built
package (`dist/zeej-ui.es.js` + `dist/types/*.d.ts`). Rebuild after
token/component changes: `npm run build:lib`.

### Component list (all 21)

| Component | Use | Primary app |
| --- | --- | --- |
| `AppShell` | Window chrome + header (logo, name, version, status pill, search, actions) + status bar + locked ZEEJ pill bar | All 3 |
| `Card` | Elevated container, 16–20px padding, 8px radius, 1px border | All 3 |
| `KpiCard` (+ `TrendBadge`) | Label + large tabular value + trend badge + optional sparkline | All 3 |
| `StyledChart` (+ `compactNumber`) | Smooth area/line chart, gradient fill, dashed gridlines, dark tooltip badge | All 3 |
| `StatusPill` (+ `riskTone`, `riskLabel`) | Critical / High / Medium / Low / Poisoned / Clean / Active / Offline, always with a dot | All 3 |
| `DataRow` | Icon + name + sub-label, pill + right-aligned number, hairline divider | All 3 |
| `DataTable` | Sortable columns, pill filters, search, hover actions, pagination | All 3 |
| `Button` | Primary / Ghost / Danger, 32/36px, icon + text | All 3 |
| `SearchBar` | 36px search input, optional ⌘K hint | All 3 |
| `FilterChips` (+ `toggleChip`) | Pill filter chips (Type / Risk / Date / Status) | All 3 |
| `GraphCanvas` | Pan/zoom node-edge graph, minimap, hover-highlight, click-to-inspect | AgentHound |
| `ChainFlow` | Horizontal staged flow (4 stage cards + arrows), severity pill per stage | MCPGhost |
| `TraceView` | Vertical retrieval trace with confidence meter and banners | CorpusRoot |
| `TerminalLog` | Dark terminal panel, colour-coded INFO/WARN/ERROR/SUCCESS, copy + download | MCPGhost |
| `EvidencePanel` | Evidence file row (filename + SHA-256 + size) + download, outcome banner, session ID | All 3 |
| `DiffView` | Before/after two-column diff (green trusted vs red injected) | CorpusRoot |
| `Checklist` | Mitigation checklist with re-scan action | All 3 |
| `CommandPalette` (+ `useCommandPalette`) | Raycast-style ⌘K palette | All 3 |
| `EmptyState` | Empty state with a next action | All 3 |
| `Skeleton` / `SkeletonCard` | Skeleton loading — never a bare spinner | All 3 |
| `Toast` / `ToastStack` (+ `useToasts`) | Toasts for scan complete / export done / rollback confirmed | All 3 |

Every component also exports its props type (e.g. `KpiCardProps`,
`TableColumn<T>`, `FlowStage`, `GraphNode`), so apps get full typing.

### Minimal app shell example

```tsx
import { AppShell, Button, Card, StatusPill } from "@zeej/ui";

export function App() {
  return (
    <AppShell
      name="AgentHound"
      version="v2.1.0 · Attack-Path Graph for AI Agents"
      status={<StatusPill tone="active" label="Live Scan · Active" />}
      statusChip="12 Servers · 5 Online"
      searchPlaceholder="Search agents, paths, nodes…"
      actions={<Button variant="primary">Export evidence</Button>}
      statusBar={<span>Session zeej-… · Local-first · ~/ZEEJ/</span>}
    >
      <Card title="Agent inventory" sub="7 agents">
        {/* … */}
      </Card>
    </AppShell>
  );
}
```

## Rust crate — shared Tauri commands (`rust/`)

Pure Rust, **no webview / Tauri runtime dependency** — the crate compiles
with plain `cargo build` and needs no system libraries (no webkit2gtk,
no GTK). It holds the *logic* of the commands all three apps reuse; each
app wires them into its own Tauri layer with a thin `#[tauri::command]`
wrapper (the `tauri` crate itself is not a dependency here — it lives in
each app's own `Cargo.toml`, where the webview/system libraries are also
declared):

```rust
// In the app's src-tauri crate:
#[tauri::command]
fn zeej_save_project(project: zeej_ui::Project) -> Result<zeej_ui::ProjectMeta, String> {
    zeej_ui::save_project(&project).map_err(|e| e.to_string())
}

#[tauri::command]
fn zeej_export_evidence_pack(
    app: String,
    session_id: Option<String>,
    entries: Vec<zeej_ui::EvidenceEntry>,
) -> Result<zeej_ui::EvidenceExport, String> {
    zeej_ui::export_evidence_pack(&app, session_id.as_deref(), &entries)
        .map_err(|e| e.to_string())
}
```

Add it to an app's `Cargo.toml`:

```toml
[dependencies]
zeej-ui = { path = "../crates/zeej-ui/rust" }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

The repo root (`Cargo.toml`) already lists
`crates/zeej-ui/rust` as a member.

### Projects — local-first, under `~/ZEEJ/projects/`

| Function | Behaviour |
| --- | --- |
| `save_project(&Project) -> Result<ProjectMeta>` | Writes `~/ZEEJ/projects/<slug>.zeej.json` (pretty JSON, atomic write via temp file + rename). Assigns a session ID if empty; preserves the original `created_at` on re-save. |
| `open_project(name_or_path) -> Result<Project>` | Name (slugified) or exact `.zeej.json` path. |
| `list_projects() -> Result<Vec<ProjectMeta>>` | Newest first; metadata only, `data` payload not loaded. |
| `delete_project(name) -> Result<bool>` | `true` if a file was removed. |

`Project { name, app, session_id, created_at, updated_at, data }` — `app`
is `"mcpghost" | "agenthound" | "corpusroot"`; `data` is the app's own
domain state as free-form JSON (this crate never interprets it). Names are
slugified (`"Acme agent audit"` → `acme-agent-audit`), which also blocks
path traversal — a slug never contains `/` or `..`.

### Evidence packs — JSONL log + SHA-256 + session ID, under `~/ZEEJ/evidence/`

| Function | Behaviour |
| --- | --- |
| `export_evidence_pack(app, session_id, entries) -> Result<EvidenceExport>` | Writes `~/ZEEJ/evidence/<session_id>.jsonl` (one JSON object per line, in order) plus a `<session_id>.sha256` sidecar. Returns the receipt: session ID, file name, path, SHA-256 of the exact bytes written, size, entry count. A session ID is generated (`zeej-<app>-<unix>-<suffix>`) when none is supplied. |
| `verify_evidence_pack(path, expected_sha256) -> Result<bool>` | Recomputes the SHA-256 and compares — run before trusting a pack someone hands you. |
| `new_session_id(app) -> String` | Session IDs are the chain-of-custody key: they name the pack, appear in the report, and are shown in the `EvidencePanel` component. |

`EvidenceEntry { ts, type, message, fields }` — `fields` is the
app-specific structured payload. Never put credentials in entries.

### Reports — Markdown rendering

| Function | Behaviour |
| --- | --- |
| `render_report(&Report) -> String` | Pure function (no I/O): title, app, session, summary, a findings table (`Severity \| Finding \| Detail \| Evidence \| Recommendation`) with per-severity counts, evidence file list, and a verification footer. Apps can preview it before saving. |
| `save_report(&Report) -> Result<PathBuf>` | Writes `~/ZEEJ/reports/<session_id>.md`. |

`Report { title, app, session_id, summary, findings: Vec<Finding>, evidence_files, created_at }`;
`Finding { title, severity: Critical|High|Medium|Low|Info, detail, evidence, recommendation }`.

### Errors

All fallible functions return `Result<T, ZeejUiError>`; its `Display`
strings are safe to hand straight to a Tauri command's
`Result<_, String>` error channel.

### Test-only helpers

`save_project_in`, `open_project_in`, `list_projects_in`,
`delete_project_in`, `export_evidence_pack_in`, `save_report_in` take an
explicit base directory instead of `~/ZEEJ` — they exist so tests never
touch the real home directory. Apps should use the plain functions.

## Demo showcase

Not vendored in this repo. In the monorepo, `demo/main.tsx` renders
**every** component on one page with the lab sample data in
`demo/sampleData.ts` (lab/demo data only, no real credentials, keys,
or user data).

```sh
npm run dev          # live showcase at http://localhost:5173
```

## Scripts & verification

```sh
npm install          # install deps (React 19, TypeScript, Vite 7)
npm run typecheck    # tsc --noEmit
npm run build:lib    # vite lib build + .d.ts emit (dist/types/)
npm run build:lib    # vite lib build + .d.ts emit (dist/types/)

# Rust (from the repo root):
cargo build -p zeej-ui
cargo test -p zeej-ui
```

Build outputs: `dist/zeej-ui.es.js` + `dist/ui.css` + `dist/types/`
(the library the app imports) and `target/debug/libzeej_ui.rlib`
(the Rust crate). `node_modules/` and `target/` are build artefacts,
not committed sources. `dist/` is committed on purpose so the app
builds without a separate design-system build step; rebuild it with
`npm run build:lib` after changing a component or a token.
