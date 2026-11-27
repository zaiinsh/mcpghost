//! `zeej-ui` — shared backend logic for the ZEEJ tools
//! (MCPGhost, AgentHound, CorpusRoot).
//!
//! Pure Rust, no webview / Tauri runtime dependency. Each app wires these
//! plain functions into its own Tauri layer with a thin `#[tauri::command]`
//! wrapper (see the crate README for the exact wrapper pattern):
//!
//! ```ignore
//! #[tauri::command]
//! fn zeej_save_project(project: zeej_ui::Project) -> Result<zeej_ui::ProjectMeta, String> {
//!     zeej_ui::save_project(&project).map_err(|e| e.to_string())
//! }
//! ```
//!
//! Three command families:
//! * **Projects** — local-first project files under `~/ZEEJ/projects/`.
//! * **Evidence packs** — a JSONL log file sealed with a SHA-256 hash and a
//!   session ID, written under `~/ZEEJ/evidence/`.
//! * **Reports** — Markdown rendering of a scan/session report.
//!
//! Everything here is lab/demo-safe: no credentials, keys, or user data are
//! ever read or written by this crate.

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::fmt;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

/// Error type for all `zeej-ui` commands. Display strings are safe to hand
/// straight to a Tauri command's `Result<_, String>` error channel.
#[derive(Debug)]
pub enum ZeejUiError {
    Io(std::io::Error),
    Json(serde_json::Error),
    InvalidInput(String),
    NotFound(String),
}

impl fmt::Display for ZeejUiError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ZeejUiError::Io(e) => write!(f, "I/O error: {e}"),
            ZeejUiError::Json(e) => write!(f, "JSON error: {e}"),
            ZeejUiError::InvalidInput(msg) => write!(f, "Invalid input: {msg}"),
            ZeejUiError::NotFound(msg) => write!(f, "Not found: {msg}"),
        }
    }
}

impl std::error::Error for ZeejUiError {}

impl From<std::io::Error> for ZeejUiError {
    fn from(e: std::io::Error) -> Self {
        ZeejUiError::Io(e)
    }
}

impl From<serde_json::Error> for ZeejUiError {
    fn from(e: serde_json::Error) -> Self {
        ZeejUiError::Json(e)
    }
}

pub type Result<T> = std::result::Result<T, ZeejUiError>;

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/// Root of all local-first ZEEJ data: `~/ZEEJ`.
pub fn zeej_home() -> Result<PathBuf> {
    std::env::home_dir()
        .map(|h| h.join("ZEEJ"))
        .ok_or_else(|| ZeejUiError::InvalidInput("could not determine home directory".into()))
}

/// Seconds since the Unix epoch (UTC).
pub fn unix_now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

/// Short pseudo-random suffix from the current time + process id.
/// std-only; no RNG dependency. Unique enough for session IDs and temp dirs.
fn unique_suffix() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.subsec_nanos())
        .unwrap_or(0);
    let pid = std::process::id();
    format!("{:04x}{:04x}", (nanos ^ (pid << 16)) & 0xffff, nanos & 0xffff)
}

/// New session ID, e.g. `zeej-mcpghost-1794655200-a1b2c3d4`.
/// Session IDs are the chain-of-custody key: they name the evidence pack,
/// appear in the report, and are shown in the `EvidencePanel` component.
pub fn new_session_id(app: &str) -> String {
    format!("zeej-{}-{}-{}", slugify(app), unix_now(), unique_suffix())
}

/// Filesystem-safe slug: lowercase, `[a-z0-9-]` kept, everything else
/// becomes `-`, runs collapsed, empty input becomes `"untitled"`.
/// Also blocks path traversal — a slug never contains `/` or `..`.
pub fn slugify(name: &str) -> String {
    let mut out = String::with_capacity(name.len());
    let mut last_dash = true; // suppress a leading dash
    for ch in name.chars() {
        if ch.is_ascii_alphanumeric() {
            out.push(ch.to_ascii_lowercase());
            last_dash = false;
        } else if !last_dash {
            out.push('-');
            last_dash = true;
        }
    }
    while out.ends_with('-') {
        out.pop();
    }
    if out.is_empty() {
        out.push_str("untitled");
    }
    out
}

/// SHA-256 hex digest of `bytes`.
pub fn sha256_hex(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    hex_encode(&hasher.finalize())
}

fn hex_encode(bytes: &[u8]) -> String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = String::with_capacity(bytes.len() * 2);
    for b in bytes {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

fn ensure_dir(dir: &Path) -> Result<()> {
    fs::create_dir_all(dir)?;
    Ok(())
}

// ---------------------------------------------------------------------------
// Projects — local-first, under ~/ZEEJ/projects/
// ---------------------------------------------------------------------------

/// `~/ZEEJ/projects/`.
pub fn projects_dir() -> Result<PathBuf> {
    Ok(zeej_home()?.join("projects"))
}

/// A saved project. `data` is the app's own domain state (scan results,
/// graph, settings, …) as free-form JSON — this crate never interprets it.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    /// Human name, e.g. `"Acme agent audit"`.
    pub name: String,
    /// Owning app: `"mcpghost" | "agenthound" | "corpusroot"`.
    pub app: String,
    /// Session that produced this project (see [`new_session_id`]).
    #[serde(default)]
    pub session_id: String,
    /// Unix seconds, set on save.
    #[serde(default)]
    pub updated_at: u64,
    /// Unix seconds, set on first save.
    #[serde(default)]
    pub created_at: u64,
    /// The app's domain state.
    #[serde(default)]
    pub data: serde_json::Value,
}

/// What `save_project` / `list_projects` report back: identity + location,
/// without the (possibly large) `data` payload.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectMeta {
    pub name: String,
    pub app: String,
    pub slug: String,
    pub session_id: String,
    pub created_at: u64,
    pub updated_at: u64,
    pub path: PathBuf,
}

fn project_path(dir: &Path, slug: &str) -> PathBuf {
    dir.join(format!("{slug}.zeej.json"))
}

fn meta_for(project: &Project, slug: &str, path: PathBuf) -> ProjectMeta {
    ProjectMeta {
        name: project.name.clone(),
        app: project.app.clone(),
        slug: slug.to_string(),
        session_id: project.session_id.clone(),
        created_at: project.created_at,
        updated_at: project.updated_at,
        path,
    }
}

/// Save (create or overwrite) a project. The file is
/// `~/ZEEJ/projects/<slug>.zeej.json`, pretty-printed JSON.
/// Returns the project metadata, including the file path.
pub fn save_project(project: &Project) -> Result<ProjectMeta> {
    save_project_in(project, &zeej_home()?)
}

/// Same as [`save_project`], but rooted at `base` instead of `~/ZEEJ`.
/// Used by tests so they never touch the real home directory.
pub fn save_project_in(project: &Project, base: &Path) -> Result<ProjectMeta> {
    if project.name.trim().is_empty() {
        return Err(ZeejUiError::InvalidInput(
            "project name must not be empty".into(),
        ));
    }
    if project.app.trim().is_empty() {
        return Err(ZeejUiError::InvalidInput(
            "project app must not be empty".into(),
        ));
    }
    let dir = base.join("projects");
    ensure_dir(&dir)?;
    let slug = slugify(&project.name);
    let path = project_path(&dir, &slug);

    let now = unix_now();
    let mut stored = project.clone();
    if stored.session_id.trim().is_empty() {
        stored.session_id = new_session_id(&stored.app);
    }
    if stored.created_at == 0 {
        // Keep an existing project's original creation time on re-save.
        stored.created_at = fs::read_to_string(&path)
            .ok()
            .and_then(|s| serde_json::from_str::<Project>(&s).ok())
            .map(|p| p.created_at)
            .filter(|t| *t != 0)
            .unwrap_or(now);
    }
    stored.updated_at = now;

    let json = serde_json::to_string_pretty(&stored)?;
    // Write atomically: temp file + rename, so a crash never leaves a
    // half-written project behind.
    let tmp = dir.join(format!(".{slug}.tmp-{}", unique_suffix()));
    fs::write(&tmp, json.as_bytes())?;
    if let Err(e) = fs::rename(&tmp, &path) {
        let _ = fs::remove_file(&tmp);
        return Err(e.into());
    }
    Ok(meta_for(&stored, &slug, path))
}

/// Open a project by name (slugified) or by exact file path.
/// `name_or_path` ending in `.zeej.json` and containing a `/` is treated
/// as a path; anything else is a project name resolved under
/// `~/ZEEJ/projects/`.
pub fn open_project(name_or_path: &str) -> Result<Project> {
    open_project_in(name_or_path, &zeej_home()?)
}

/// Same as [`open_project`], rooted at `base` (see [`save_project_in`]).
pub fn open_project_in(name_or_path: &str, base: &Path) -> Result<Project> {
    let path = if name_or_path.contains('/') || name_or_path.contains('\\') {
        PathBuf::from(name_or_path)
    } else {
        project_path(&base.join("projects"), &slugify(name_or_path))
    };
    if !path.exists() {
        return Err(ZeejUiError::NotFound(format!(
            "project not found: {}",
            path.display()
        )));
    }
    let text = fs::read_to_string(&path)?;
    Ok(serde_json::from_str(&text)?)
}

/// List all saved projects, newest first. Reads only the metadata fields
/// (name/app/session/timestamps) — the `data` payload is not loaded.
pub fn list_projects() -> Result<Vec<ProjectMeta>> {
    list_projects_in(&zeej_home()?)
}

/// Same as [`list_projects`], rooted at `base` (see [`save_project_in`]).
pub fn list_projects_in(base: &Path) -> Result<Vec<ProjectMeta>> {
    let dir = base.join("projects");
    ensure_dir(&dir)?;
    let mut metas = Vec::new();
    for entry in fs::read_dir(&dir)? {
        let entry = entry?;
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        let Some(stem) = path.file_stem().and_then(|s| s.to_str()) else {
            continue;
        };
        let Some(slug) = stem.strip_suffix(".zeej").map(|s| s.to_string()) else {
            continue;
        };
        let Ok(text) = fs::read_to_string(&path) else {
            continue;
        };
        let Ok(project) = serde_json::from_str::<Project>(&text) else {
            continue;
        };
        metas.push(meta_for(&project, &slug, path));
    }
    metas.sort_by(|a, b| b.updated_at.cmp(&a.updated_at));
    Ok(metas)
}

/// Delete a project by name. Returns `true` if a file was removed.
pub fn delete_project(name: &str) -> Result<bool> {
    delete_project_in(name, &zeej_home()?)
}

/// Same as [`delete_project`], rooted at `base` (see [`save_project_in`]).
pub fn delete_project_in(name: &str, base: &Path) -> Result<bool> {
    let path = project_path(&base.join("projects"), &slugify(name));
    if !path.exists() {
        return Ok(false);
    }
    fs::remove_file(path)?;
    Ok(true)
}

// ---------------------------------------------------------------------------
// Evidence packs — JSONL log + SHA-256 + session ID, under ~/ZEEJ/evidence/
// ---------------------------------------------------------------------------

/// `~/ZEEJ/evidence/`.
pub fn evidence_dir() -> Result<PathBuf> {
    Ok(zeej_home()?.join("evidence"))
}

/// One line of an evidence log. Serialized as a single JSON object per line
/// (JSONL). `fields` carries the app-specific payload — never credentials.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvidenceEntry {
    /// Unix seconds.
    pub ts: u64,
    /// e.g. `"tool_call"`, `"policy_block"`, `"containment"`.
    #[serde(rename = "type")]
    pub entry_type: String,
    /// Short human-readable summary.
    pub message: String,
    /// App-specific structured payload.
    #[serde(default)]
    pub fields: BTreeMap<String, serde_json::Value>,
}

impl EvidenceEntry {
    pub fn new(entry_type: impl Into<String>, message: impl Into<String>) -> Self {
        Self {
            ts: unix_now(),
            entry_type: entry_type.into(),
            message: message.into(),
            fields: BTreeMap::new(),
        }
    }

    pub fn with(mut self, key: impl Into<String>, value: serde_json::Value) -> Self {
        self.fields.insert(key.into(), value);
        self
    }
}

/// Result of an evidence-pack export: what the `EvidencePanel` component
/// displays (file name, SHA-256, size, session ID).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EvidenceExport {
    pub session_id: String,
    pub app: String,
    pub file_name: String,
    pub path: PathBuf,
    /// SHA-256 of the exact `.jsonl` bytes written.
    pub sha256: String,
    pub size_bytes: u64,
    pub entry_count: usize,
    pub created_at: u64,
}

/// Seal `entries` into an evidence pack and write it to
/// `~/ZEEJ/evidence/<session_id>.jsonl`, plus a `<session_id>.sha256`
/// sidecar containing the hash. One JSON object per line, in order.
/// Returns the export receipt (hash + session ID + path).
pub fn export_evidence_pack(
    app: &str,
    session_id: Option<&str>,
    entries: &[EvidenceEntry],
) -> Result<EvidenceExport> {
    export_evidence_pack_in(app, session_id, entries, &zeej_home()?)
}

/// Same as [`export_evidence_pack`], rooted at `base` (see [`save_project_in`]).
pub fn export_evidence_pack_in(
    app: &str,
    session_id: Option<&str>,
    entries: &[EvidenceEntry],
    base: &Path,
) -> Result<EvidenceExport> {
    if app.trim().is_empty() {
        return Err(ZeejUiError::InvalidInput("app must not be empty".into()));
    }
    let session_id = match session_id {
        Some(s) if !s.trim().is_empty() => s.trim().to_string(),
        _ => new_session_id(app),
    };
    let dir = base.join("evidence");
    ensure_dir(&dir)?;

    let mut bytes = Vec::new();
    for entry in entries {
        let line = serde_json::to_string(entry)?;
        bytes.extend_from_slice(line.as_bytes());
        bytes.push(b'\n');
    }
    let sha256 = sha256_hex(&bytes);
    let file_name = format!("{session_id}.jsonl");
    let path = dir.join(&file_name);
    fs::write(&path, &bytes)?;
    fs::write(dir.join(format!("{session_id}.sha256")), format!("{sha256}  {file_name}\n"))?;

    Ok(EvidenceExport {
        session_id,
        app: slugify(app),
        file_name,
        path,
        sha256,
        size_bytes: bytes.len() as u64,
        entry_count: entries.len(),
        created_at: unix_now(),
    })
}

/// Recompute the SHA-256 of an exported pack and compare it with the
/// recorded hash. Use this before trusting a pack someone hands you.
pub fn verify_evidence_pack(path: &Path, expected_sha256: &str) -> Result<bool> {
    let bytes = fs::read(path)?;
    Ok(sha256_hex(&bytes).eq_ignore_ascii_case(expected_sha256.trim()))
}

// ---------------------------------------------------------------------------
// Reports — Markdown rendering
// ---------------------------------------------------------------------------

/// Severity of a report finding. Serializes to its lowercase name.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Severity {
    Critical,
    High,
    Medium,
    Low,
    Info,
}

impl fmt::Display for Severity {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let s = match self {
            Severity::Critical => "Critical",
            Severity::High => "High",
            Severity::Medium => "Medium",
            Severity::Low => "Low",
            Severity::Info => "Info",
        };
        f.write_str(s)
    }
}

/// One finding in a report.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Finding {
    pub title: String,
    pub severity: Severity,
    /// One-line description of what was found.
    pub detail: String,
    /// Evidence reference, e.g. a log line, a hash, or a file name.
    #[serde(default)]
    pub evidence: String,
    /// Suggested fix / next step.
    #[serde(default)]
    pub recommendation: String,
}

/// A scan/session report, rendered to Markdown by [`render_report`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Report {
    pub title: String,
    /// Owning app: `"mcpghost" | "agenthound" | "corpusroot"`.
    pub app: String,
    /// Session that produced this report (see [`new_session_id`]).
    pub session_id: String,
    /// Short prose summary shown under the title.
    #[serde(default)]
    pub summary: String,
    #[serde(default)]
    pub findings: Vec<Finding>,
    /// Evidence pack file names referenced by this report.
    #[serde(default)]
    pub evidence_files: Vec<String>,
    /// Unix seconds; defaults to now when 0.
    #[serde(default)]
    pub created_at: u64,
}

/// Render a report as Markdown. Pure function — no I/O, so apps can preview
/// it in the UI before saving, and tests can assert on the exact output.
pub fn render_report(report: &Report) -> String {
    let mut out = String::new();
    out.push_str(&format!("# {}\n\n", report.title));
    out.push_str(&format!("- **App:** {}\n", report.app));
    out.push_str(&format!("- **Session:** `{}`\n", report.session_id));
    let created = if report.created_at == 0 {
        unix_now()
    } else {
        report.created_at
    };
    out.push_str(&format!("- **Generated (unix):** {created}\n"));
    out.push('\n');

    if !report.summary.trim().is_empty() {
        out.push_str("## Summary\n\n");
        out.push_str(report.summary.trim());
        out.push_str("\n\n");
    }

    out.push_str("## Findings\n\n");
    if report.findings.is_empty() {
        out.push_str("No findings.\n\n");
    } else {
        let mut counts: BTreeMap<String, usize> = BTreeMap::new();
        for f in &report.findings {
            *counts.entry(f.severity.to_string()).or_insert(0) += 1;
        }
        let summary: Vec<String> = counts
            .iter()
            .map(|(sev, n)| format!("{n} {sev}"))
            .collect();
        out.push_str(&format!("{} finding(s): {}.\n\n", report.findings.len(), summary.join(", ")));
        out.push_str("| Severity | Finding | Detail | Evidence | Recommendation |\n");
        out.push_str("| --- | --- | --- | --- | --- |\n");
        for f in &report.findings {
            out.push_str(&format!(
                "| {} | {} | {} | {} | {} |\n",
                f.severity,
                md_cell(&f.title),
                md_cell(&f.detail),
                md_cell(&f.evidence),
                md_cell(&f.recommendation),
            ));
        }
        out.push('\n');
    }

    if !report.evidence_files.is_empty() {
        out.push_str("## Evidence\n\n");
        for file in &report.evidence_files {
            out.push_str(&format!("- `{file}`\n"));
        }
        out.push('\n');
    }

    out.push_str("---\n\n*Generated by ZEEJ — local-first. Verify the evidence pack SHA-256 before trusting this report.*\n");
    out
}

/// Render a report and save it as Markdown under
/// `~/ZEEJ/reports/<session_id>.md`. Returns the file path.
pub fn save_report(report: &Report) -> Result<PathBuf> {
    save_report_in(report, &zeej_home()?)
}

/// Same as [`save_report`], rooted at `base` (see [`save_project_in`]).
pub fn save_report_in(report: &Report, base: &Path) -> Result<PathBuf> {
    let dir = base.join("reports");
    ensure_dir(&dir)?;
    let session = if report.session_id.trim().is_empty() {
        new_session_id(&report.app)
    } else {
        report.session_id.clone()
    };
    let path = dir.join(format!("{session}.md"));
    fs::write(&path, render_report(report).as_bytes())?;
    Ok(path)
}

/// Escape a value for a Markdown table cell.
fn md_cell(s: &str) -> String {
    s.replace('|', "\\|").replace('\n', " ")
}

// ---------------------------------------------------------------------------
// Tests (std-only temp dirs — no dev-dependencies)
// ---------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicU64, Ordering};

    static COUNTER: AtomicU64 = AtomicU64::new(0);

    /// Unique scratch dir under the OS temp dir; removed by the caller.
    fn scratch() -> PathBuf {
        let n = COUNTER.fetch_add(1, Ordering::SeqCst);
        let dir = std::env::temp_dir().join(format!("zeej-ui-test-{}-{}", std::process::id(), n));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn slugify_blocks_traversal() {
        assert_eq!(slugify("Acme Agent Audit!"), "acme-agent-audit");
        assert_eq!(slugify("../../etc/passwd"), "etc-passwd");
        assert_eq!(slugify(""), "untitled");
        assert_eq!(slugify("  "), "untitled");
    }

    #[test]
    fn sha256_matches_known_vector() {
        // echo -n "abc" | sha256sum
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn session_id_round_trips() {
        let id = new_session_id("MCPGhost");
        assert!(id.starts_with("zeej-mcpghost-"), "{id}");
        assert_eq!(id.matches('-').count(), 3);
    }

    #[test]
    fn project_save_open_list_delete() {
        let base = scratch();
        let project = Project {
            name: "Acme agent audit".into(),
            app: "agenthound".into(),
            session_id: String::new(), // auto-assigned on save
            created_at: 0,
            updated_at: 0,
            data: serde_json::json!({"agents": 7}),
        };
        let meta = save_project_in(&project, &base).unwrap();
        assert_eq!(meta.slug, "acme-agent-audit");
        assert!(meta.session_id.starts_with("zeej-agenthound-"));
        assert!(meta.path.exists());
        assert_eq!(meta.path.parent().unwrap().file_name().unwrap(), "projects");

        let opened = open_project_in("Acme agent audit", &base).unwrap();
        assert_eq!(opened.data["agents"], 7);
        assert_eq!(opened.session_id, meta.session_id);
        assert_eq!(opened.created_at, meta.created_at);

        // Re-save keeps the original created_at.
        let meta2 = save_project_in(&opened, &base).unwrap();
        assert_eq!(meta2.created_at, meta.created_at);

        let listed = list_projects_in(&base).unwrap();
        assert_eq!(listed.len(), 1);
        assert_eq!(listed[0].slug, "acme-agent-audit");

        assert!(matches!(open_project_in("no such project", &base), Err(ZeejUiError::NotFound(_))));
        assert!(!delete_project_in("no such project", &base).unwrap());
        assert!(delete_project_in("Acme agent audit", &base).unwrap());
        assert!(list_projects_in(&base).unwrap().is_empty());

        assert!(matches!(
            save_project_in(&Project { name: "  ".into(), ..project.clone() }, &base),
            Err(ZeejUiError::InvalidInput(_))
        ));
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn evidence_pack_round_trip() {
        let base = scratch();
        let entries = vec![
            EvidenceEntry::new("tool_call", "transfer_funds from mcp-payments")
                .with("tool", serde_json::json!("transfer_funds")),
            EvidenceEntry::new("policy_block", "outbound network blocked"),
        ];
        let export = export_evidence_pack_in("mcpghost", None, &entries, &base).unwrap();
        assert_eq!(export.entry_count, 2);
        assert!(export.session_id.starts_with("zeej-mcpghost-"));
        assert_eq!(export.file_name, format!("{}.jsonl", export.session_id));
        assert!(export.path.exists());
        assert!(base.join("evidence").join(format!("{}.sha256", export.session_id)).exists());
        // The recorded hash matches the file on disk.
        assert!(verify_evidence_pack(&export.path, &export.sha256).unwrap());
        assert!(!verify_evidence_pack(&export.path, "00").unwrap());
        // File is valid JSONL: two parseable lines.
        let text = fs::read_to_string(&export.path).unwrap();
        assert_eq!(text.lines().count(), 2);
        for line in text.lines() {
            let v: serde_json::Value = serde_json::from_str(line).unwrap();
            assert!(v.get("type").is_some() && v.get("message").is_some());
        }
        let _ = fs::remove_dir_all(&base);
    }

    #[test]
    fn report_save_round_trip() {
        let report = Report {
            title: "MCPGhost scan — demo".into(),
            app: "mcpghost".into(),
            session_id: "zeej-mcpghost-1-demo".into(),
            summary: "One poison chain blocked.".into(),
            findings: vec![Finding {
                title: "Prompt injection in tool description".into(),
                severity: Severity::Critical,
                detail: "Injected instruction in mcp-payments description.".into(),
                evidence: "pack.jsonl line 1".into(),
                recommendation: "Quarantine the tool and rotate keys.".into(),
            }],
            evidence_files: vec!["zeej-mcpghost-1-demo.jsonl".into()],
            created_at: 1_700_000_000,
        };
        let md = render_report(&report);
        assert!(md.contains("# MCPGhost scan — demo"));
        assert!(md.contains("zeej-mcpghost-1-demo"));
        assert!(md.contains("| Critical | Prompt injection in tool description |"));
        assert!(md.contains("1 finding(s): 1 Critical."));

        let base = scratch();
        let path = save_report_in(&report, &base).unwrap();
        assert_eq!(path, base.join("reports").join("zeej-mcpghost-1-demo.md"));
        assert!(path.exists());
        assert_eq!(fs::read_to_string(&path).unwrap(), md);
        let _ = fs::remove_dir_all(&base);
    }
}
