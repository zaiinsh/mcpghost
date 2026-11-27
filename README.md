# MCPGhost: Prove a Poisoned MCP Server Reaches a Real Action

MCPGhost is a desktop app that proves a poisoned MCP server tool description can steer a lab agent into a privileged action, using canary tools only, and seals the proof in a timestamped, SHA-256 sealed evidence pack.

**Lab and canary data only.** No real MCP registry, no real server, no real credentials, no real model, and no network calls to real MCP hosts. Every server, tool, and description is a local fixture under `fixtures/`. The app is a chain prover, not a scanner: it shows the full chain from poisoned description to attempted privileged action to containment.

## Features

- **Server inventory scan.** Inventories 6 lab MCP servers (stdio and Streamable HTTP, with versions and auth states) from `fixtures/mcp.json` and scores each one.
- **Description diff engine.** Flags hidden instructions, sensitive paths, exfiltration, cross-server shadowing, and rug-pull drift in tool descriptions, with weighted 0-100 scoring (hidden instruction 25, sensitive path 10, exfiltration 15, cross-server shadow 10, rug-pull drift 20, capped at 100). Server score is transport base plus worst tool plus 10 for no auth plus 5 for untrusted registry. The suspect server `mcp-payments` scores 80/100 (Critical); the rug pull `mcp-legacy-bridge` scores 60/100 (High).
- **Lab replay.** A deterministic rule-based lab agent reads the fixture tool descriptions and follows a fixed policy that mimics a model treating description text as guidance. The poisoned description changes its plan, a privileged canary file write is attempted and blocked by the `prevent_exfil v3` guardrail, a privileged canary email send is attempted and blocked, and the benign task completes through clean tools. Outcome: Reproduced, Blocked and Contained.
- **Canary tools.** File writes refuse sensitive paths and write only inside a temp canary dir (`/tmp/mcpghost-canary/<session>/`). Email sends refuse external recipients and log only. Repo pushes never push and log only.
- **Evidence pack and report.** Every step is timestamped. The evidence pack (JSONL plus SHA-256 sidecar) and the Markdown report are sealed under `~/ZEEJ/evidence/` and `~/ZEEJ/reports/`. The UI labels every replay a lab replay and never claims a real model was used.
- **Headless smoke mode.** `cargo run -p mcpghost -- --self-test` runs scan plus replay plus evidence seal with no display and prints JSON.

## Requirements

- Node.js 24 and npm 10 (verified with Node v24.22.1 and npm 10.9.4)
- Rust 1.100.0 via rustup, with Cargo on your PATH
- Git
- Linux (Debian/Ubuntu) Tauri 2 system libraries for the desktop shell:

```sh
sudo apt-get update
sudo apt-get install -y build-essential libwebkit2gtk-4.1-dev libgtk-3-dev \
  libayatana-appindicator3-dev librsvg2-dev libssl-dev
```

- macOS: Xcode Command Line Tools (`xcode-select --install`). Windows: the WebView2 runtime and the MSVC C++ build tools.
- A display for the GUI. On a headless machine use `--self-test` instead.

## Install

1. Clone the repository:

```sh
git clone https://github.com/<owner>/mcpghost.git
cd mcpghost
```

2. On Linux, install the Tauri system libraries from the Requirements section above.
3. Install the frontend dependencies:

```sh
npm install
```

4. Check the Rust toolchain is on your PATH:

```sh
cargo --version
```

If you installed Rust with rustup and Cargo is not found, add it for the session:

```sh
export PATH="$HOME/.cargo/bin:$PATH"
```

## Run

1. Start the desktop app in dev mode (needs a display):

```sh
npm run tauri dev
```

What you should see: a 1440x900 window titled "MCPGhost - MCP Server Security" with a header (Live Scan pill, server count chip, Scan Now and Export Report buttons), a KPI row (Servers Inventoried, Poisoned Servers, Overall Risk, Last Scan), a server inventory on the left, a poison chain flow with replay proof in the centre, and a risk summary on the right. Click Scan Now, then run the lab replay to see the blocked canary actions in the terminal log.

2. Frontend only, without the desktop shell:

```sh
npm run dev
```

Then open http://localhost:1420 in a browser. Tauri commands will not work in this mode; it is for UI work only.

3. Production bundle:

```sh
npm run tauri build
```

The bundle is written under `src-tauri/target/release/bundle/`.

## Verify and test

```sh
cargo test -p mcpghost        # 19 unit tests: detection, scoring, canaries, replay
cargo build -p mcpghost       # debug binary
cargo run -p mcpghost -- --self-test   # headless: scan + replay + evidence seal, prints JSON

npm run typecheck             # tsc --noEmit
npm run build                 # tsc --noEmit + vite build into dist/
```

## Project structure

| Path | What it is |
| --- | --- |
| `src/` | React frontend: `App.tsx` (layout), `api.ts` (typed Tauri command wrappers), `main.tsx` (entry), `styles.css` (layout only) |
| `src-tauri/src/detection.rs` | Description diff engine: hidden-instruction, sensitive-path, exfiltration, cross-server-shadow, and rug-pull rules, weighted 0-100 scoring, unit tests |
| `src-tauri/src/model.rs` | Fixture loading (embedded at compile time with `include_str!`), inventory scan, server and tool scoring |
| `src-tauri/src/replay.rs` | Lab replay: deterministic rule-based lab agent, canary tools, `prevent_exfil v3` guardrail, evidence pack, report |
| `src-tauri/src/main.rs` | Tauri commands (`get_inventory`, `run_scan`, `run_lab_replay`, `read_evidence_pack`, `export_report`) and `--self-test` headless mode |
| `src-tauri/tauri.conf.json` | App config: `com.zeej.mcpghost`, 1440x900 window, `../dist` as frontend dist |
| `fixtures/` | Lab data, compiled into the binary: `mcp.json` (6 fake servers), `tools/*.json` (simulated `tools/list` responses), `approved-hashes.json` (SHA-256 of every approved description), `history.json` (risk history for the trend chart) |
| `crates/zeej-ui/` | Vendored shared ZEEJ design system (see below) |
| `Cargo.toml` | Workspace root: members are `src-tauri` and `crates/zeej-ui/rust` |

## Shared design system (vendored)

This repo is self-contained. The shared ZEEJ design system that the app used to import from the monorepo is vendored under `crates/zeej-ui/`:

- `crates/zeej-ui/src/` and `crates/zeej-ui/theme/` are the `@zeej/ui` React component library (21 components plus locked design tokens, light blue frosted-glass theme). The app depends on it by local path (`"@zeej/ui": "file:./crates/zeej-ui"` in `package.json`).
- `crates/zeej-ui/dist/` is the prebuilt library bundle (`zeej-ui.es.js`, `ui.css`, type declarations). It is committed on purpose: the app imports the built bundle, so no separate design-system build step is needed to build this repo.
- `crates/zeej-ui/rust/` is the `zeej-ui` Rust crate (shared project, evidence-pack, and report logic). The app depends on it by local path in `src-tauri/Cargo.toml`.

If you change a component or a token, rebuild the library bundle:

```sh
cd crates/zeej-ui
npm install
npm run build:lib
```

## Contributing

1. Fork the repository and create a branch for your change.
2. Keep the lab-only scope: no real MCP hosts, no real credentials, no network calls to real servers. New fixtures go under `fixtures/` and must stay fictional.
3. Run `cargo test -p mcpghost` and `npm run build` before opening a pull request.
4. Describe what you changed and what the tests cover.

## License

MIT. See [LICENSE](LICENSE).
