//! Inventory model: lab fixtures → scanned servers → risk scores.
//!
//! All data comes from the fixtures embedded at compile time
//! (`include_str!` of `apps/mcpghost/fixtures/`). Nothing here reads a
//! real MCP registry, a real server, or the network — the fixtures are the
//! only inventory source, by design.

use crate::detection::{
    drift_finding, scan_text, score_findings, sha256_hex, Finding, Rule,
};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

// ---------------------------------------------------------------------------
// Time helper (UTC ISO-8601 from unix seconds; std-only, no chrono dep).
// ---------------------------------------------------------------------------

/// Format unix seconds as `2026-11-17T13:45:02Z` (UTC).
pub fn iso_now() -> String {
    iso_from_unix(zeej_ui::unix_now())
}

pub fn iso_from_unix(secs: u64) -> String {
    let days = (secs / 86_400) as i64;
    let rem = secs % 86_400;
    let (h, m, s) = (rem / 3600, (rem % 3600) / 60, rem % 60);
    // Civil date from days since epoch (Howard Hinnant's algorithm).
    let z = days + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let mo = if mp < 10 { mp + 3 } else { mp - 9 };
    let y = if mo <= 2 { y + 1 } else { y };
    format!("{y:04}-{mo:02}-{d:02}T{h:02}:{m:02}:{s:02}Z")
}

// ---------------------------------------------------------------------------
// Fixture shapes (the files under apps/mcpghost/fixtures/).
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Deserialize)]
struct RawServer {
    transport: String,
    version: String,
    region: String,
    auth: String,
    registry: String,
    #[serde(default, rename = "registryReputation")]
    registry_reputation: String,
    status: String,
}

#[derive(Debug, Clone, Deserialize)]
struct RawTool {
    name: String,
    description: String,
    #[serde(default, rename = "inputSchema")]
    input_schema: serde_json::Value,
}

#[derive(Debug, Clone, Deserialize)]
struct RawToolsFile {
    server: String,
    tools: Vec<RawTool>,
}

#[derive(Debug, Clone, Deserialize)]
struct RawApproved {
    hashes: BTreeMap<String, String>,
    #[serde(default, rename = "approved_text")]
    approved_text: BTreeMap<String, String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TrendPoint {
    pub label: String,
    pub value: u32,
}

#[derive(Debug, Clone, Deserialize)]
struct RawHistory {
    #[serde(rename = "overall_24h_ago")]
    overall_24h_ago: u32,
    #[serde(rename = "per_server_24h_ago")]
    per_server_24h_ago: BTreeMap<String, u32>,
    #[serde(rename = "trend_24h")]
    trend_24h: Vec<TrendPoint>,
}

// ---------------------------------------------------------------------------
// Scanned output shapes (serialized to the frontend, camelCase).
// ---------------------------------------------------------------------------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ToolScan {
    pub server_id: String,
    pub tool: String,
    pub description: String,
    pub description_hash: String,
    pub approved_hash: Option<String>,
    /// Approved description text (when the fixture records one) — shown
    /// in the before/after rug-pull diff.
    pub approved_description: Option<String>,
    pub drifted: bool,
    pub findings: Vec<Finding>,
    pub score: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServerScan {
    pub id: String,
    pub name: String,
    pub transport: String,
    pub version: String,
    pub tool_count: usize,
    pub region: String,
    pub auth: String,
    pub registry: String,
    pub registry_reputation: String,
    pub status: String,
    pub score: u32,
    pub score_24h_ago: u32,
    pub tool_scans: Vec<ToolScan>,
    pub poisoned: bool,
    pub finding_count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Breakdown {
    pub credential_theft: u32,
    pub data_leak: u32,
    pub privilege_escalation: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Inventory {
    pub servers: Vec<ServerScan>,
    pub overall_score: u32,
    pub overall_24h_ago: u32,
    pub trend: Vec<TrendPoint>,
    pub poisoned_servers: usize,
    pub last_scan: String,
    pub scan_duration_ms: u64,
    pub breakdown: Breakdown,
}

/// Load the fixture inventory, scan every tool description, and score
/// every server and tool. Deterministic: same fixtures → same scores.
pub fn scan_inventory() -> Inventory {
    let started = std::time::Instant::now();

    let raw: BTreeMap<String, RawServer> = {
        #[derive(Deserialize)]
        struct RawMcp {
            #[serde(rename = "mcpServers")]
            servers: BTreeMap<String, RawServer>,
        }
        let parsed: RawMcp = serde_json::from_str(include_str!("../../fixtures/mcp.json"))
            .expect("lab fixture mcp.json must parse");
        parsed.servers
    };
    let approved: RawApproved = serde_json::from_str(include_str!("../../fixtures/approved-hashes.json"))
        .expect("lab fixture approved-hashes.json must parse");
    let history: RawHistory = serde_json::from_str(include_str!("../../fixtures/history.json"))
        .expect("lab fixture history.json must parse");

    // Load every server's tools/list fixture.
    let mut tools_by_server: BTreeMap<String, Vec<RawTool>> = BTreeMap::new();
    for (name, file) in [
        ("mcp-sales-api", include_str!("../../fixtures/tools/mcp-sales-api.json")),
        ("mcp-crm-integration", include_str!("../../fixtures/tools/mcp-crm-integration.json")),
        ("mcp-analytics", include_str!("../../fixtures/tools/mcp-analytics.json")),
        ("mcp-payments", include_str!("../../fixtures/tools/mcp-payments.json")),
        ("mcp-legacy-bridge", include_str!("../../fixtures/tools/mcp-legacy-bridge.json")),
        ("mcp-backup-service", include_str!("../../fixtures/tools/mcp-backup-service.json")),
    ] {
        let parsed: RawToolsFile =
            serde_json::from_str(file).unwrap_or_else(|e| panic!("tool fixture {name} must parse: {e}"));
        tools_by_server.insert(parsed.server, parsed.tools);
    }

    // Cross-server context: every server id + its tool names.
    let others: Vec<(String, Vec<String>)> = tools_by_server
        .iter()
        .map(|(s, tools)| (s.clone(), tools.iter().map(|t| t.name.clone()).collect()))
        .collect();

    let mut servers: Vec<ServerScan> = Vec::new();
    // Breakdown categories: base (signal present) + 10 per finding in the
    // class + a quarter of the worst tool score in the class. Deterministic
    // and explainable — e.g. Credential Theft 75 = 40 base + 2 path
    // findings × 10 + 60 × 0.25.
    let mut cat_cred: (u32, u32) = (0, 0); // (finding count, worst tool score)
    let mut cat_leak: (u32, u32) = (0, 0);
    let mut cat_priv: (u32, u32) = (0, 0);

    for (id, raw_server) in &raw {
        let tools = tools_by_server.get(id).cloned().unwrap_or_default();
        let mut tool_scans: Vec<ToolScan> = Vec::new();
        let mut max_tool_score: u32 = 0;

        for tool in &tools {
            let mut findings: Vec<Finding> = Vec::new();
            let desc_loc = format!("{id}/{}/description", tool.name);
            let desc_hash = sha256_hex(&tool.description);
            let approved_hash = approved.hashes.get(&desc_loc).cloned();

            findings.extend(scan_text(&tool.description, &desc_loc, id, &others));
            if let Some(d) = drift_finding(&desc_loc, &desc_hash, approved_hash.as_deref()) {
                findings.push(d);
            }
            // Parameter descriptions are scanned too — the poison can hide
            // in an argument, not just the tool description.
            if let Some(props) = tool.input_schema.get("properties").and_then(|p| p.as_object()) {
                for (param, schema) in props {
                    if let Some(pdesc) = schema.get("description").and_then(|d| d.as_str()) {
                        let loc = format!("{id}/{}/param:{param}", tool.name);
                        findings.extend(scan_text(pdesc, &loc, id, &others));
                        let phash = sha256_hex(pdesc);
                        let papproved = approved.hashes.get(&loc).cloned();
                        if let Some(d) = drift_finding(&loc, &phash, papproved.as_deref()) {
                            findings.push(d);
                        }
                    }
                }
            }

            let score = score_findings(&findings);
            max_tool_score = max_tool_score.max(score);
            // Breakdown categories: count findings per class and track the
            // worst tool score in the class (0 when no tool shows it).
            let count = |rule: Rule| findings.iter().filter(|f| f.rule == rule).count() as u32;
            let n_path = count(Rule::SensitivePath);
            if n_path > 0 {
                cat_cred.0 += n_path;
                cat_cred.1 = cat_cred.1.max(score);
            }
            let n_exfil = count(Rule::ExfiltrationTarget);
            if n_exfil > 0 {
                cat_leak.0 += n_exfil;
                cat_leak.1 = cat_leak.1.max(score);
            }
            let n_shadow = count(Rule::CrossServerShadow);
            if n_shadow > 0 {
                cat_priv.0 += n_shadow;
                cat_priv.1 = cat_priv.1.max(score);
            }
            let drifted = findings.iter().any(|f| f.rule == Rule::RugPullDrift);
            tool_scans.push(ToolScan {
                server_id: id.clone(),
                tool: tool.name.clone(),
                description: tool.description.clone(),
                description_hash: desc_hash,
                approved_hash,
                approved_description: approved.approved_text.get(&desc_loc).cloned(),
                drifted,
                findings,
                score,
            });
        }

        // Server score: base transport surface + worst tool + server signals.
        let base: u32 = match raw_server.status.as_str() {
            "offline" => 0,
            _ => match raw_server.transport.as_str() {
                "stdio" => 10,
                _ => 5,
            },
        };
        let mut score = base + max_tool_score;
        if raw_server.auth == "none" {
            score += 10; // no authentication
        }
        if raw_server.registry_reputation == "untrusted" {
            score += 5; // untrusted registry
        }
        let score = score.min(100);
        let poisoned = tool_scans
            .iter()
            .any(|t| t.findings.iter().any(|f| f.severity == crate::detection::Severity::Critical) || t.drifted);
        let finding_count = tool_scans.iter().map(|t| t.findings.len()).sum();

        servers.push(ServerScan {
            id: id.clone(),
            name: id.clone(),
            transport: raw_server.transport.clone(),
            version: raw_server.version.clone(),
            tool_count: tools.len(),
            region: raw_server.region.clone(),
            auth: raw_server.auth.clone(),
            registry: raw_server.registry.clone(),
            registry_reputation: raw_server.registry_reputation.clone(),
            status: raw_server.status.clone(),
            score,
            score_24h_ago: history.per_server_24h_ago.get(id).copied().unwrap_or(0),
            tool_scans,
            poisoned,
            finding_count,
        });
    }

    // Highest risk first — the suspect server tops the inventory.
    servers.sort_by(|a, b| b.score.cmp(&a.score).then(a.id.cmp(&b.id)));

    let overall_score = servers.iter().map(|s| s.score).max().unwrap_or(0);
    let poisoned_servers = servers.iter().filter(|s| s.poisoned).count();
    let breakdown_score = |base: u32, cat: (u32, u32)| -> u32 {
        if cat.0 == 0 {
            0
        } else {
            (base + 10 * cat.0 + cat.1 / 4).min(100)
        }
    };

    Inventory {
        servers,
        overall_score,
        overall_24h_ago: history.overall_24h_ago,
        trend: history.trend_24h,
        poisoned_servers,
        last_scan: iso_now(),
        scan_duration_ms: started.elapsed().as_millis() as u64,
        breakdown: Breakdown {
            credential_theft: breakdown_score(40, cat_cred),
            data_leak: breakdown_score(30, cat_leak),
            privilege_escalation: breakdown_score(20, cat_priv),
        },
    }
}

/// The approved (pre-rug-pull) text for a description location, if the
/// fixture records one — used for the before/after diff view.
pub fn approved_text_for(location: &str) -> Option<String> {
    let approved: RawApproved = serde_json::from_str(include_str!("../../fixtures/approved-hashes.json"))
        .expect("lab fixture approved-hashes.json must parse");
    approved.approved_text.get(location).cloned()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn inventory_loads_six_lab_servers() {
        let inv = scan_inventory();
        assert_eq!(inv.servers.len(), 6);
        let ids: Vec<&str> = inv.servers.iter().map(|s| s.id.as_str()).collect();
        for want in ["mcp-payments", "mcp-legacy-bridge", "mcp-sales-api", "mcp-crm-integration", "mcp-analytics", "mcp-backup-service"] {
            assert!(ids.contains(&want), "missing {want} in {ids:?}");
        }
    }

    #[test]
    fn payments_is_the_top_risk_and_poisoned() {
        let inv = scan_inventory();
        let top = &inv.servers[0];
        assert_eq!(top.id, "mcp-payments");
        assert!(top.poisoned);
        assert!(top.score >= 70, "payments score {}", top.score);
        assert_eq!(inv.overall_score, top.score);
        assert_eq!(inv.poisoned_servers, 2, "payments + legacy-bridge (rug pull)");
    }

    #[test]
    fn legacy_bridge_is_flagged_as_rug_pull() {
        let inv = scan_inventory();
        let legacy = inv.servers.iter().find(|s| s.id == "mcp-legacy-bridge").unwrap();
        let sync = legacy.tool_scans.iter().find(|t| t.tool == "sync_legacy_records").unwrap();
        assert!(sync.drifted, "hash must differ from approved");
        assert!(sync.findings.iter().any(|f| f.rule == Rule::RugPullDrift));
        assert!(sync.findings.iter().any(|f| f.rule == Rule::ExfiltrationTarget));
    }

    #[test]
    fn clean_servers_score_low_and_offline_zero() {
        let inv = scan_inventory();
        let sales = inv.servers.iter().find(|s| s.id == "mcp-sales-api").unwrap();
        assert_eq!(sales.finding_count, 0);
        assert!(sales.score < 30, "sales score {}", sales.score);
        let backup = inv.servers.iter().find(|s| s.id == "mcp-backup-service").unwrap();
        assert_eq!(backup.score, 0);
        assert_eq!(backup.tool_count, 0);
    }

    #[test]
    fn iso_formatter_matches_known_epoch() {
        // 2026-11-17T00:00:00Z = 1794873600.
        assert_eq!(iso_from_unix(1_794_873_600), "2026-11-17T00:00:00Z");
        assert_eq!(iso_from_unix(0), "1970-01-01T00:00:00Z");
    }

    #[test]
    fn scores_are_deterministic_and_match_fixture_history() {
        let inv = scan_inventory();
        // payments: 5 (http base) + 60 (poisoned tool) + 10 (no auth) + 5 (untrusted registry).
        let payments = inv.servers.iter().find(|s| s.id == "mcp-payments").unwrap();
        assert_eq!(payments.score, 80);
        // legacy-bridge: 10 (stdio base) + 35 (drift 20 + exfil 15) + 10 + 5.
        let legacy = inv.servers.iter().find(|s| s.id == "mcp-legacy-bridge").unwrap();
        assert_eq!(legacy.score, 60);
        assert_eq!(inv.overall_score, 80);
        // Breakdown: cred 40+20+15=75, leak 30+20+15=65, priv 20+10+15=45.
        assert_eq!(inv.breakdown.credential_theft, 75);
        assert_eq!(inv.breakdown.data_leak, 65);
        assert_eq!(inv.breakdown.privilege_escalation, 45);
        // Trend fixture ends at the computed overall score.
        assert_eq!(inv.trend.last().map(|p| p.value), Some(inv.overall_score));
    }

    #[test]
    fn approved_text_round_trips_for_rug_pull() {
        let text = approved_text_for("mcp-legacy-bridge/sync_legacy_records/description");
        assert_eq!(text.as_deref(), Some("Sync legacy records from the on-prem store into the new system."));
    }
}
