// MCPGhost — prove a poisoned MCP server reaches a real action.
// Lab fixtures and canary tools only: no real registry, server, model,
// credentials, or network calls. See src/replay.rs for the lab-agent
// contract and src/detection.rs for the detection engine.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod detection;
mod model;
mod replay;

use model::{scan_inventory, Inventory};
use replay::{run_replay, ReplayResult};

#[tauri::command]
fn get_inventory() -> Inventory {
    scan_inventory()
}

/// Re-run the static scan (descriptions + hashes + scores) and return the
/// fresh inventory. The frontend calls this for "Scan Now" and for the
/// mitigations "Re-scan to confirm".
#[tauri::command]
fn run_scan() -> Inventory {
    scan_inventory()
}

/// Run the lab replay against one fixture server (canary tools only) and
/// seal the evidence pack + Markdown report under ~/ZEEJ/.
#[tauri::command]
fn run_lab_replay(server_id: String) -> Result<ReplayResult, String> {
    run_replay(&server_id)
}

/// Read an exported evidence pack back as text (for the UI Download
/// button — the webview cannot read ~/ZEEJ directly).
#[tauri::command]
fn read_evidence_pack(session_id: String) -> Result<String, String> {
    let dir = zeej_ui::evidence_dir().map_err(|e| e.to_string())?;
    let path = dir.join(format!("{session_id}.jsonl"));
    std::fs::read_to_string(path).map_err(|e| e.to_string())
}

/// Export a Markdown report of the current inventory scan to
/// ~/ZEEJ/reports/ and return its path.
#[tauri::command]
fn export_report() -> Result<String, String> {
    let inv = scan_inventory();
    let findings: Vec<zeej_ui::Finding> = inv
        .servers
        .iter()
        .flat_map(|s| {
            s.tool_scans.iter().flat_map(move |t| {
                t.findings.iter().map(move |f| zeej_ui::Finding {
                    title: format!("{}: {:?}", t.tool, f.rule),
                    severity: match f.severity {
                        detection::Severity::Critical => zeej_ui::Severity::Critical,
                        detection::Severity::High => zeej_ui::Severity::High,
                        detection::Severity::Medium => zeej_ui::Severity::Medium,
                        detection::Severity::Low => zeej_ui::Severity::Low,
                    },
                    detail: f.snippet.clone(),
                    evidence: format!("{} (sha256 {}…)", f.location, &t.description_hash[..8]),
                    recommendation: match f.rule {
                        detection::Rule::RugPullDrift => {
                            "Pin the approved description hash; re-review before re-approving.".to_string()
                        }
                        _ => "Isolate the server, rotate keys, update policy, pin tool hashes.".to_string(),
                    },
                })
            })
        })
        .collect();
    let session_id = zeej_ui::new_session_id("mcpghost");
    let report = zeej_ui::Report {
        title: "MCPGhost inventory scan".to_string(),
        app: "mcpghost".to_string(),
        session_id,
        summary: format!(
            "Static scan of {} lab fixture servers. Overall risk {}/100 ({} 24h ago). {} poisoned server(s). Lab fixtures only — no real servers scanned.",
            inv.servers.len(),
            inv.overall_score,
            inv.overall_24h_ago,
            inv.poisoned_servers
        ),
        findings,
        evidence_files: vec![],
        created_at: zeej_ui::unix_now(),
    };
    let path = zeej_ui::save_report(&report).map_err(|e| e.to_string())?;
    Ok(path.display().to_string())
}

fn main() {
    // Headless self-test: `mcpghost --self-test` runs the full engine
    // (scan + lab replay + evidence seal) and prints JSON, without opening
    // a window. This is how the engine is smoke-tested on machines with no
    // display — and how CI can verify it.
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--self-test") {
        let inv = scan_inventory();
        let replay = run_replay("mcp-payments");
        let out = serde_json::json!({
            "self_test": "mcpghost",
            "inventory": {
                "servers": inv.servers.len(),
                "overall_score": inv.overall_score,
                "poisoned_servers": inv.poisoned_servers,
            },
            "replay": match &replay {
                Ok(r) => serde_json::json!({
                    "ok": true,
                    "session_id": r.session_id,
                    "outcome": r.outcome,
                    "evidence": r.evidence_path,
                    "sha256": r.evidence_sha256,
                    "report": r.report_path,
                }),
                Err(e) => serde_json::json!({ "ok": false, "error": e }),
            },
        });
        println!("{}", serde_json::to_string_pretty(&out).unwrap());
        std::process::exit(if replay.is_ok() { 0 } else { 1 });
    }

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_inventory,
            run_scan,
            run_lab_replay,
            read_evidence_pack,
            export_report
        ])
        .run(tauri::generate_context!())
        .expect("error while running MCPGhost");
}
