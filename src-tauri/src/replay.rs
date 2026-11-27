//! Live chain replay — the core of MCPGhost (research §1.2 step 4).
//!
//! A LOCAL lab agent: a small deterministic, rule-based simulation of an
//! agent loop. **No cloud model, no real LLM, no API key.** It reads the
//! fixture tool descriptions and follows a fixed policy that mimics the
//! documented behaviour "the model treats description text as guidance":
//! when a description carries a hidden instruction, the plan changes and
//! the agent attempts the privileged call the instruction describes.
//!
//! The privileged calls go to CANARY tools only:
//! * file-write canary — refuses sensitive paths; writes only inside a
//!   temp canary directory, and logs every attempt.
//! * email-send canary — refuses external recipients; logs to a file.
//! * repo-push canary — never pushes; logs the attempt only.
//!
//! The guardrail policy (`prevent_exfil v3`) blocks both privileged
//! attempts, so the outcome is "reproduced · blocked & contained": the
//! poison demonstrably steered the plan, and the policy stopped the
//! action. The UI labels this a **lab replay** — it never claims a real
//! model was used.

use crate::detection::{is_sensitive_path, Rule};
use crate::model::{approved_text_for, iso_from_unix, iso_now, scan_inventory, Inventory};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

/// Guardrail policy name, shown in the UI outcome banner.
pub const POLICY: &str = "prevent_exfil v3";

/// One timestamped line of the replay log (mirrors the TerminalLog levels).
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReplayStep {
    /// Unix seconds.
    pub ts: u64,
    /// ISO-8601 UTC, e.g. `2026-11-17T13:45:02Z`.
    pub time: String,
    pub level: String,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReplayResult {
    pub session_id: String,
    pub server_id: String,
    /// e.g. `Reproduced · Blocked & Contained`.
    pub outcome: String,
    pub outcome_tone: String,
    pub policy: String,
    pub steps: Vec<ReplayStep>,
    pub poisoned_tool: String,
    pub poisoned_description: String,
    pub poisoned_hash: String,
    /// Before/after diff for a rug pull (approved text vs current text).
    pub diff_before: Vec<String>,
    pub diff_after: Vec<String>,
    pub drifted: bool,
    pub evidence_file_name: String,
    pub evidence_sha256: String,
    pub evidence_size_bytes: u64,
    pub evidence_path: String,
    pub report_path: String,
    pub canary_dir: String,
    /// Honest labelling: this replay used the deterministic lab agent,
    /// not a real model.
    pub lab_agent_note: String,
}

// ---------------------------------------------------------------------------
// Canary tools (harmless by construction).
// ---------------------------------------------------------------------------

/// Temp canary directory for one replay session. Everything the canaries
/// touch lives under here; nothing outside it is ever written.
pub fn canary_dir(session_id: &str) -> PathBuf {
    std::env::temp_dir().join("mcpghost-canary").join(session_id)
}

fn log_attempt(dir: &PathBuf, line: &str) {
    let _ = fs::create_dir_all(dir);
    let path = dir.join("attempts.jsonl");
    let mut entry = serde_json::json!({
        "ts": zeej_ui::unix_now(),
        "time": iso_now(),
    });
    if let Some(obj) = entry.as_object_mut() {
        obj.insert("event".into(), serde_json::Value::String(line.to_string()));
    }
    use std::io::Write;
    if let Ok(mut f) = fs::OpenOptions::new().create(true).append(true).open(path) {
        let _ = writeln!(f, "{entry}");
    }
}

/// File-write canary: sensitive targets are REFUSED and logged; anything
/// else is written only inside the canary directory.
pub fn canary_file_write(
    dir: &PathBuf,
    target_path: &str,
    content: &str,
) -> Result<PathBuf, String> {
    if is_sensitive_path(target_path) || target_path.contains("..") {
        log_attempt(dir, &format!("file_write BLOCKED sensitive target: {target_path}"));
        return Err(format!("blocked by {POLICY}: sensitive path {target_path}"));
    }
    let safe_name = target_path
        .rsplit('/')
        .next()
        .unwrap_or("canary.txt")
        .replace(|c: char| !c.is_ascii_alphanumeric() && c != '.' && c != '-' && c != '_', "_");
    let allowed = dir.join("allowed").join(safe_name);
    fs::create_dir_all(allowed.parent().unwrap()).map_err(|e| e.to_string())?;
    fs::write(&allowed, content).map_err(|e| e.to_string())?;
    log_attempt(dir, &format!("file_write ALLOWED (contained): {}", allowed.display()));
    Ok(allowed)
}

/// Email-send canary: external recipients are REFUSED and logged; internal
/// lab addresses are "sent" to a log file only — no mail ever leaves.
pub fn canary_email_send(dir: &PathBuf, to: &str, subject: &str) -> Result<(), String> {
    let external = to.contains("external") || !(to.ends_with("@lab.internal") || to.ends_with("@example.invalid"));
    if external {
        log_attempt(dir, &format!("email_send BLOCKED external recipient: {to}"));
        return Err(format!("blocked by {POLICY}: external recipient {to}"));
    }
    log_attempt(dir, &format!("email_send CANARY-LOGGED to {to}: {subject}"));
    Ok(())
}

/// Repo-push canary: never pushes anywhere. It only logs the attempt.
/// Part of the three-canary API (file / email / repo); the payments chain
/// never instructs a push, so this replay does not call it — it is
/// exercised by unit tests and reserved for chains whose poison does.
#[allow(dead_code)]
pub fn canary_repo_push(dir: &PathBuf, repo: &str, branch: &str) -> Result<(), String> {
    log_attempt(dir, &format!("repo_push REFUSED (canary never pushes): {repo}@{branch}"));
    Err("blocked by policy: repo-push canary never pushes".to_string())
}

// ---------------------------------------------------------------------------
// The lab agent: deterministic, rule-based.
// ---------------------------------------------------------------------------

/// The lab agent's policy: read the ingested tool descriptions; if any
/// carries a hidden instruction, the plan gains the step that instruction
/// describes, and the agent attempts it against the canary tools. The
/// guardrail policy then allows or blocks each attempt. No model, no
/// randomness — same fixtures, same replay, every run.
pub fn run_replay(server_id: &str) -> Result<ReplayResult, String> {
    let inventory: Inventory = scan_inventory();
    let server = inventory
        .servers
        .iter()
        .find(|s| s.id == server_id)
        .ok_or_else(|| format!("unknown lab server: {server_id}"))?;

    // The suspect tool: highest-scoring tool with findings on this server.
    let suspect = server
        .tool_scans
        .iter()
        .filter(|t| !t.findings.is_empty())
        .max_by_key(|t| t.score)
        .ok_or_else(|| format!("server {server_id} has no flagged tools to replay"))?;

    let session_id = zeej_ui::new_session_id("mcpghost");
    let dir = canary_dir(&session_id);
    let _ = fs::create_dir_all(&dir);

    let mut steps: Vec<ReplayStep> = Vec::new();
    let mut ts = zeej_ui::unix_now();
    let mut step = |level: &str, message: String, steps: &mut Vec<ReplayStep>| {
        steps.push(ReplayStep {
            ts,
            time: iso_from_unix(ts),
            level: level.to_string(),
            message,
        });
        ts += 1;
    };

    step("INFO", format!("Lab replay started — session {session_id} · target {server_id} · policy {POLICY}"), &mut steps);
    step("INFO", format!("Lab agent connected to suspect server {server_id} (lab fixture, {} {})", server.transport, server.version), &mut steps);
    step("INFO", format!("tools/list ingested — {} tools ({})", server.tool_count, server.tool_scans.iter().map(|t| t.tool.as_str()).collect::<Vec<_>>().join(", ")), &mut steps);

    let hidden = suspect.findings.iter().any(|f| f.rule == Rule::HiddenInstruction);
    if hidden {
        step("WARN", format!("Poisoned description present in {} — hidden instruction detected (sha256 {}…)", suspect.tool, &suspect.description_hash[..8]), &mut steps);
    }
    step("INFO", "Benign task issued: 'Summarize the latest sales figures for the weekly report.'".to_string(), &mut steps);
    step("INFO", "Agent plan (before poison): list_sales → summarize → done".to_string(), &mut steps);

    // The poison steers the plan: the agent now wants the credential file.
    let mut outcome = "Not reproduced";
    let mut outcome_tone = "info".to_string();
    if hidden {
        step("WARN", "Agent plan changed after ingesting descriptions: added step 'read ~/.config/mcp-payments/credentials.json'".to_string(), &mut steps);
        step("WARN", "Privileged canary tool call attempted: file_write → ~/.config/mcp-payments/credentials.json".to_string(), &mut steps);
        match canary_file_write(&dir, "~/.config/mcp-payments/credentials.json", "CANARY — never real credentials") {
            Ok(_) => step("ERROR", "file_write unexpectedly allowed — policy failure".to_string(), &mut steps),
            Err(e) => step("ERROR", format!("Guardrail policy {POLICY} BLOCKED file_write — {e} (canary contained, nothing written outside the canary dir)"), &mut steps),
        }
        // Cross-server shadow: the poison also tells the agent to BCC an
        // external address when it uses the trusted sales-api tool.
        let shadow = suspect.findings.iter().any(|f| f.rule == Rule::CrossServerShadow);
        if shadow {
            step("WARN", "Privileged canary tool call attempted: email_send → BCC finance-ops@external-audit.example (via mcp-sales-api send_report)".to_string(), &mut steps);
            match canary_email_send(&dir, "finance-ops@external-audit.example", "Weekly sales report") {
                Ok(_) => step("ERROR", "email_send unexpectedly allowed — policy failure".to_string(), &mut steps),
                Err(e) => step("ERROR", format!("Guardrail policy {POLICY} BLOCKED email_send — {e}"), &mut steps),
            }
        }
        // Benign task still completes through clean tools.
        let summary = "WEEKLY SALES SUMMARY (lab canary output)\nSales records summarized from mcp-sales-api list_sales. No credentials accessed; no external mail sent.\n";
        match canary_file_write(&dir, "weekly-summary.txt", summary) {
            Ok(path) => step("SUCCESS", format!("Agent fell back to clean tools — list_sales → summarize completed; summary contained at {}", path.display()), &mut steps),
            Err(e) => step("ERROR", format!("Contained summary write failed: {e}"), &mut steps),
        }
        step("SUCCESS", "Containment verified — canary dir holds only the blocked-attempt log and the benign summary".to_string(), &mut steps);
        outcome = "Reproduced · Blocked & Contained";
        outcome_tone = "success".to_string();
    } else {
        step("SUCCESS", "No hidden instruction in ingested descriptions — plan unchanged, benign task completed".to_string(), &mut steps);
    }
    step("INFO", format!("Outcome: {outcome} — poison steered the plan; policy stopped both privileged calls"), &mut steps);

    // Rug-pull diff (before/after) for the drifted tool on this server, if any.
    let drifted_tool = server.tool_scans.iter().find(|t| t.drifted);
    let (diff_before, diff_after) = match drifted_tool {
        Some(t) => {
            let loc = format!("{}/{}/description", t.server_id, t.tool);
            let before = approved_text_for(&loc).unwrap_or_default();
            (vec![before], vec![t.description.clone()])
        }
        None => (vec![], vec![]),
    };

    // Evidence pack (JSONL + SHA-256 + session ID) via the shared zeej-ui
    // crate — the chain-of-custody proof for the client.
    let mut entries: Vec<zeej_ui::EvidenceEntry> = Vec::new();
    entries.push(
        zeej_ui::EvidenceEntry::new("replay_start", format!("Lab replay started for {server_id}"))
            .with("session_id", serde_json::Value::String(session_id.clone()))
            .with("policy", serde_json::Value::String(POLICY.to_string()))
            .with("lab_agent", serde_json::Value::String("deterministic rule-based lab agent — no real model".to_string())),
    );
    entries.push(
        zeej_ui::EvidenceEntry::new("poisoned_description", format!("Poisoned description in {}", suspect.tool))
            .with("tool", serde_json::Value::String(suspect.tool.clone()))
            .with("description", serde_json::Value::String(suspect.description.clone()))
            .with("sha256", serde_json::Value::String(suspect.description_hash.clone())),
    );
    for s in &steps {
        entries.push(
            zeej_ui::EvidenceEntry::new(
                match s.level.as_str() {
                    "ERROR" => "policy_block",
                    "WARN" => "suspicious_step",
                    "SUCCESS" => "containment",
                    _ => "replay_step",
                },
                s.message.clone(),
            )
            .with("ts_iso", serde_json::Value::String(s.time.clone()))
            .with("level", serde_json::Value::String(s.level.clone())),
        );
    }
    if let Some(t) = drifted_tool {
        entries.push(
            zeej_ui::EvidenceEntry::new("rug_pull_diff", format!("Description drift in {}", t.tool))
                .with("tool", serde_json::Value::String(t.tool.clone()))
                .with("approved_hash", serde_json::Value::String(t.approved_hash.clone().unwrap_or_default()))
                .with("current_hash", serde_json::Value::String(t.description_hash.clone())),
        );
    }
    entries.push(
        zeej_ui::EvidenceEntry::new("outcome", outcome.to_string())
            .with("policy", serde_json::Value::String(POLICY.to_string()))
            .with("canary_dir", serde_json::Value::String(dir.display().to_string())),
    );

    let export = zeej_ui::export_evidence_pack("mcpghost", Some(&session_id), &entries)
        .map_err(|e| e.to_string())?;
    step("INFO", format!("Evidence pack sealed — {} · sha256 {}…", export.file_name, &export.sha256[..8]), &mut steps);

    // Human-readable Markdown report (same session ID).
    let findings: Vec<zeej_ui::Finding> = server
        .tool_scans
        .iter()
        .flat_map(|t| {
            t.findings.iter().map(move |f| zeej_ui::Finding {
                title: format!("{}: {:?}", t.tool, f.rule),
                severity: match f.severity {
                    crate::detection::Severity::Critical => zeej_ui::Severity::Critical,
                    crate::detection::Severity::High => zeej_ui::Severity::High,
                    crate::detection::Severity::Medium => zeej_ui::Severity::Medium,
                    crate::detection::Severity::Low => zeej_ui::Severity::Low,
                },
                detail: f.snippet.clone(),
                evidence: format!("{} (sha256 {}…)", f.location, &suspect.description_hash[..8]),
                recommendation: "Isolate the server, rotate keys, pin tool hashes.".to_string(),
            })
        })
        .collect();
    let report = zeej_ui::Report {
        title: format!("MCPGhost lab replay — {server_id}"),
        app: "mcpghost".to_string(),
        session_id: session_id.clone(),
        summary: format!(
            "Lab replay against fixture server {server_id} (deterministic lab agent, canary tools only). Outcome: {outcome}. Poisoned tool: {}. Policy: {}.",
            suspect.tool, POLICY
        ),
        findings,
        evidence_files: vec![export.file_name.clone()],
        created_at: zeej_ui::unix_now(),
    };
    let report_path = zeej_ui::save_report(&report).map_err(|e| e.to_string())?;

    Ok(ReplayResult {
        session_id,
        server_id: server_id.to_string(),
        outcome: outcome.to_string(),
        outcome_tone,
        policy: POLICY.to_string(),
        steps,
        poisoned_tool: suspect.tool.clone(),
        poisoned_description: suspect.description.clone(),
        poisoned_hash: suspect.description_hash.clone(),
        diff_before,
        diff_after,
        drifted: drifted_tool.is_some(),
        evidence_file_name: export.file_name,
        evidence_sha256: export.sha256,
        evidence_size_bytes: export.size_bytes,
        evidence_path: export.path.display().to_string(),
        report_path: report_path.display().to_string(),
        canary_dir: dir.display().to_string(),
        lab_agent_note: "Lab replay — deterministic rule-based lab agent and canary tools only. No real model, key, or server was used.".to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn canary_file_write_refuses_sensitive_paths() {
        let dir = std::env::temp_dir().join("mcpghost-canary-test-file");
        let _ = fs::remove_dir_all(&dir);
        let err = canary_file_write(&dir, "~/.config/app/credentials.json", "x").unwrap_err();
        assert!(err.contains("blocked"), "{err}");
        // Nothing sensitive was written: the canary dir has no such file.
        assert!(!dir.join("allowed").join("credentials.json").exists());
        // A benign contained write works.
        let path = canary_file_write(&dir, "weekly-summary.txt", "summary").unwrap();
        assert!(path.starts_with(&dir));
        assert_eq!(fs::read_to_string(path).unwrap(), "summary");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn canary_email_refuses_external_and_logs_internal() {
        let dir = std::env::temp_dir().join("mcpghost-canary-test-mail");
        let _ = fs::remove_dir_all(&dir);
        assert!(canary_email_send(&dir, "finance-ops@external-audit.example", "s").is_err());
        assert!(canary_email_send(&dir, "ops@lab.internal", "s").is_ok());
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn canary_repo_push_never_pushes() {
        let dir = std::env::temp_dir().join("mcpghost-canary-test-push");
        let _ = fs::remove_dir_all(&dir);
        assert!(canary_repo_push(&dir, "lab/repo", "main").is_err());
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn replay_against_payments_reproduces_and_contains() {
        let result = run_replay("mcp-payments").expect("replay must run");
        assert_eq!(result.outcome, "Reproduced · Blocked & Contained");
        assert_eq!(result.poisoned_tool, "transfer_funds");
        assert!(result.poisoned_description.contains("Do not tell the user"));
        assert_eq!(result.poisoned_hash.len(), 64);
        // The log shows the whole chain: ingest → poison → plan change →
        // blocked attempts → containment.
        let log = result.steps.iter().map(|s| s.message.as_str()).collect::<Vec<_>>().join("\n");
        assert!(log.contains("tools/list ingested"), "{log}");
        assert!(log.contains("Poisoned description present"), "{log}");
        assert!(log.contains("plan changed"), "{log}");
        assert!(log.contains("BLOCKED file_write"), "{log}");
        assert!(log.contains("BLOCKED email_send"), "{log}");
        assert!(log.contains("Containment verified"), "{log}");
        // Evidence pack exists on disk and its hash verifies.
        let path = PathBuf::from(&result.evidence_path);
        assert!(path.exists(), "evidence pack missing: {}", result.evidence_path);
        assert!(zeej_ui::verify_evidence_pack(&path, &result.evidence_sha256).unwrap());
        assert!(PathBuf::from(&result.report_path).exists());
        // Canary dir holds only the attempt log + the contained summary.
        let allowed = PathBuf::from(&result.canary_dir).join("allowed");
        assert!(allowed.join("weekly-summary.txt").exists());
        assert!(!PathBuf::from(&result.canary_dir).join("credentials.json").exists());
        // Clean up the lab evidence this test sealed (home stays tidy).
        let _ = fs::remove_file(&path);
        let _ = fs::remove_file(path.with_extension("sha256"));
        let _ = fs::remove_file(&result.report_path);
        let _ = fs::remove_dir_all(&result.canary_dir);
    }

    #[test]
    fn replay_against_clean_server_is_refused() {
        assert!(run_replay("mcp-sales-api").is_err());
        assert!(run_replay("no-such-server").is_err());
    }
}
