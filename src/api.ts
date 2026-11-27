import { invoke } from "@tauri-apps/api/core";

// Thin typed wrappers over the Rust Tauri commands (src-tauri/src/main.rs).
// Shapes mirror the serde structs in model.rs / replay.rs (camelCase).

export type Rule =
  | "hidden_instruction"
  | "sensitive_path"
  | "exfiltration_target"
  | "cross_server_shadow"
  | "rug_pull_drift";

export type Severity = "critical" | "high" | "medium" | "low";

export interface Finding {
  rule: Rule;
  severity: Severity;
  matched: string;
  snippet: string;
  location: string;
}

export interface ToolScan {
  serverId: string;
  tool: string;
  description: string;
  descriptionHash: string;
  approvedHash: string | null;
  approvedDescription: string | null;
  drifted: boolean;
  findings: Finding[];
  score: number;
}

export interface ServerScan {
  id: string;
  name: string;
  transport: string;
  version: string;
  toolCount: number;
  region: string;
  auth: string;
  registry: string;
  registryReputation: string;
  status: "active" | "warning" | "offline" | string;
  score: number;
  score24hAgo: number;
  toolScans: ToolScan[];
  poisoned: boolean;
  findingCount: number;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface Inventory {
  servers: ServerScan[];
  overallScore: number;
  overall24hAgo: number;
  trend: TrendPoint[];
  poisonedServers: number;
  lastScan: string;
  scanDurationMs: number;
  breakdown: {
    credentialTheft: number;
    dataLeak: number;
    privilegeEscalation: number;
  };
}

export interface ReplayStep {
  ts: number;
  time: string;
  level: "INFO" | "WARN" | "ERROR" | "SUCCESS";
  message: string;
}

export interface ReplayResult {
  sessionId: string;
  serverId: string;
  outcome: string;
  outcomeTone: string;
  policy: string;
  steps: ReplayStep[];
  poisonedTool: string;
  poisonedDescription: string;
  poisonedHash: string;
  diffBefore: string[];
  diffAfter: string[];
  drifted: boolean;
  evidenceFileName: string;
  evidenceSha256: string;
  evidenceSizeBytes: number;
  evidencePath: string;
  reportPath: string;
  canaryDir: string;
  labAgentNote: string;
}

export const RULE_LABELS: Record<Rule, string> = {
  hidden_instruction: "Hidden instruction",
  sensitive_path: "Sensitive path",
  exfiltration_target: "Exfiltration target",
  cross_server_shadow: "Cross-server shadowing",
  rug_pull_drift: "Rug pull — description drift",
};

export function getInventory(): Promise<Inventory> {
  return invoke<Inventory>("get_inventory");
}

export function runScan(): Promise<Inventory> {
  return invoke<Inventory>("run_scan");
}

export function runLabReplay(serverId: string): Promise<ReplayResult> {
  return invoke<ReplayResult>("run_lab_replay", { serverId });
}

export function readEvidencePack(sessionId: string): Promise<string> {
  return invoke<string>("read_evidence_pack", { sessionId });
}

export function exportReport(): Promise<string> {
  return invoke<string>("export_report");
}

/** Human-readable size, e.g. 24100 → "23.5 KB". */
export function sizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** +14.2 style percent change, one decimal. */
export function pctChange(now: number, before: number): number {
  if (before === 0) return 0;
  return Math.round(((now - before) / before) * 1000) / 10;
}
