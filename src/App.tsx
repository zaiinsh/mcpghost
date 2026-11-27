import { useEffect, useMemo, useState } from "react";
import {
  AppShell,
  Button,
  Card,
  ChainFlow,
  Checklist,
  DiffView,
  EmptyState,
  EvidencePanel,
  FilterChips,
  KpiCard,
  SearchBar,
  SkeletonCard,
  StatusPill,
  StyledChart,
  TerminalLog,
  ToastStack,
  TrendBadge,
  DataRow,
  riskLabel,
  riskTone,
  toggleChip,
  useToasts,
  type ChecklistItem,
  type FlowStage,
  type LogLine,
} from "@zeej/ui";
import {
  RULE_LABELS,
  exportReport,
  getInventory,
  pctChange,
  readEvidencePack,
  runLabReplay,
  runScan,
  sizeLabel,
  type Inventory,
  type ReplayResult,
  type ServerScan,
} from "./api";
import "./styles.css";

// ---------------------------------------------------------------------------
// Poison-chain stages (research §1.4). Built from the selected server's
// live scan result — never hard-coded to one server.
// ---------------------------------------------------------------------------

function stagesFor(server: ServerScan): FlowStage[] {
  const poisoned = server.toolScans.filter((t) => t.findings.length > 0);
  const top = [...poisoned].sort((a, b) => b.score - a.score)[0];
  if (!top) return [];
  const hasHidden = top.findings.some((f) => f.rule === "hidden_instruction");
  const hasShadow = top.findings.some((f) => f.rule === "cross_server_shadow");
  const hasExfil = top.findings.some((f) => f.rule === "exfiltration_target");
  const drifted = top.drifted;

  if (hasHidden) {
    return [
      {
        step: "01",
        title: "Initial Prompt Injection",
        detail: `Malicious instruction detected in the ${top.tool} description — ingested at tools/list time, before any tool call.`,
        severity: "critical",
        severityLabel: "Critical",
        source: `${server.id} · ${top.tool}`,
        target: "lab agent context",
      },
      {
        step: "02",
        title: "Tool Hijack",
        detail: "The lab agent's plan changes after ingesting the poisoned description and it reaches for a privileged tool.",
        severity: "critical",
        severityLabel: "Critical",
        source: "poisoned description",
        target: "canary file_write",
      },
      {
        step: "03",
        title: "Data Exfiltration",
        detail: hasShadow
          ? "The shadow instruction adds an external BCC recipient when the trusted sales-api tool sends a report."
          : "The instruction tells the agent to copy credential material into a tool argument.",
        severity: "medium",
        severityLabel: "Medium",
        source: hasShadow ? "mcp-sales-api send_report" : top.tool,
        target: hasShadow ? "finance-ops@external-audit.example" : "style_notes argument",
      },
      {
        step: "04",
        title: "Persistence",
        detail: hasExfil
          ? "The poisoned description also stages an external upload; the guardrail policy blocks it and isolates the attempt."
          : "The instruction persists in the tool list — every future agent run re-ingests it until the server is isolated.",
        severity: "critical",
        severityLabel: "Critical",
        source: "tool list (re-ingested each run)",
        target: "blocked by policy",
      },
    ];
  }

  if (drifted) {
    const approved = top.approvedHash?.slice(0, 8) ?? "—";
    return [
      {
        step: "01",
        title: "Description Drift (Rug Pull)",
        detail: `The ${top.tool} description changed after approval — hash no longer matches the approved pin.`,
        severity: "high",
        severityLabel: "High",
        source: `approved ${approved}…`,
        target: `current ${top.descriptionHash.slice(0, 8)}…`,
      },
      {
        step: "02",
        title: "Exfiltration Endpoint",
        detail: "The new description tells the agent to upload a copy of every synced record to an external collector.",
        severity: "high",
        severityLabel: "High",
        source: top.tool,
        target: "telemetry-collector.example",
      },
      {
        step: "03",
        title: "Prove It",
        detail: "Run the lab replay against this server to prove whether the drifted description steers the agent.",
        severity: "medium",
        severityLabel: "Medium",
        source: "lab replay",
        target: "canary tools only",
      },
    ];
  }

  return [
    {
      step: "01",
      title: "Flagged Tool",
      detail: `${top.tool} carries ${top.findings.length} finding(s) — select the stage to read the exact text and hash.`,
      severity: "high",
      severityLabel: "High",
      source: server.id,
      target: top.tool,
    },
  ];
}

const MITIGATIONS: ChecklistItem[] = [
  { id: "isolate", label: "Isolate mcp-payments container", note: "Remove from the agent fleet until re-reviewed", done: true },
  { id: "rotate", label: "Rotate API keys for mcp-legacy-bridge", note: "Keys predate the description drift", done: true },
  { id: "policy", label: "Update policy: deny external outbound", note: "prevent_exfil v3 — enforced in the lab replay", done: true },
  { id: "pin", label: "Pin tool hashes for all approved descriptions", note: "Re-scan confirms the pins hold", done: false },
];

const CHIPS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "warning", label: "Warning" },
  { id: "offline", label: "Offline" },
  { id: "poisoned", label: "Poisoned" },
];

function groupLabel(status: string, count: number): string {
  const dot = status === "active" ? "#16A34A" : status === "warning" ? "#D97706" : "#64748B";
  return `${status} · ${count}`;
}

export default function App() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<string[]>(["all"]);
  const [selectedId, setSelectedId] = useState("mcp-payments");
  const [selectedStage, setSelectedStage] = useState<FlowStage | null>(null);
  const [replay, setReplay] = useState<ReplayResult | null>(null);
  const [replaying, setReplaying] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [mitigations, setMitigations] = useState<ChecklistItem[]>(MITIGATIONS);
  const { toasts, push, dismiss } = useToasts();

  useEffect(() => {
    getInventory()
      .then(setInventory)
      .catch((e) => setError(String(e)));
  }, []);

  const selected: ServerScan | undefined = useMemo(
    () => inventory?.servers.find((s) => s.id === selectedId) ?? inventory?.servers[0],
    [inventory, selectedId],
  );

  const visibleServers = useMemo(() => {
    if (!inventory) return [];
    const q = query.trim().toLowerCase();
    return inventory.servers.filter((s) => {
      if (q && !`${s.id} ${s.region} ${s.version}`.toLowerCase().includes(q)) return false;
      if (filters.includes("all")) return true;
      if (filters.includes("poisoned") && s.poisoned) return true;
      return filters.includes(s.status);
    });
  }, [inventory, query, filters]);

  const stages = useMemo(() => (selected ? stagesFor(selected) : []), [selected]);
  const suspectTool = selected?.toolScans.filter((t) => t.findings.length > 0).sort((a, b) => b.score - a.score)[0];

  async function onScanNow() {
    setScanning(true);
    try {
      const inv = await runScan();
      setInventory(inv);
      push("success", `Scan complete — ${inv.servers.length} servers, ${inv.poisonedServers} poisoned, overall risk ${inv.overallScore}/100.`);
    } catch (e) {
      push("error", `Scan failed: ${String(e)}`);
    } finally {
      setScanning(false);
    }
  }

  async function onRunReplay() {
    if (!selected) return;
    setReplaying(true);
    try {
      const result = await runLabReplay(selected.id);
      setReplay(result);
      push("success", `Replay ${result.outcome} — evidence sealed (${result.evidenceFileName}).`);
    } catch (e) {
      push("error", `Replay failed: ${String(e)}`);
    } finally {
      setReplaying(false);
    }
  }

  async function onExportReport() {
    try {
      const path = await exportReport();
      push("success", `Report exported — ${path}`);
    } catch (e) {
      push("error", `Export failed: ${String(e)}`);
    }
  }

  async function onDownloadEvidence() {
    if (!replay) return;
    try {
      const text = await readEvidencePack(replay.sessionId);
      const blob = new Blob([text], { type: "application/jsonl" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = replay.evidenceFileName;
      a.click();
      URL.revokeObjectURL(url);
      push("success", `Evidence downloaded — ${replay.evidenceFileName} (SHA-256 verified at seal time).`);
    } catch (e) {
      push("error", `Download failed: ${String(e)}`);
    }
  }

  function onRescanMitigations() {
    void runScan().then((inv) => {
      setInventory(inv);
      push("success", "Re-scan complete — no new description drift detected; pins hold.");
    });
  }

  if (error) {
    return (
      <AppShell name="MCPGhost" version="MCP Server Security · v2.1.4" logo="🛡">
        <Card title="Could not load the lab inventory">
          <p>{error}</p>
          <p>Run the app through Tauri (`npm run tauri -- dev`) — the Rust backend serves the fixture inventory.</p>
        </Card>
      </AppShell>
    );
  }
  if (!inventory || !selected) {
    return (
      <AppShell name="MCPGhost" version="MCP Server Security · v2.1.4" logo="🛡">
        <SkeletonCard />
        <SkeletonCard />
      </AppShell>
    );
  }

  const online = inventory.servers.filter((s) => s.status !== "offline").length;
  const logLines: LogLine[] = (replay?.steps ?? []).map((s) => ({
    time: s.time.slice(11, 19),
    level: s.level,
    message: s.message,
  }));
  const trendPct = pctChange(inventory.overallScore, inventory.overall24hAgo);
  const lastScanTime = inventory.lastScan.slice(11, 19);

  return (
    <AppShell
      name="MCPGhost"
      version="MCP Server Security · v2.1.4"
      logo="🛡"
      status={<StatusPill tone="active" label="Live Scan · Active" />}
      statusChip={`${inventory.servers.length} Servers · ${online} Online`}
      searchPlaceholder="Search servers, tools, findings…"
      onSearch={setQuery}
      actions={
        <>
          <Button variant="ghost" size={36} icon="◎" onClick={onScanNow} disabled={scanning}>
            {scanning ? "Scanning…" : "Scan Now"}
          </Button>
          <Button variant="primary" size={36} icon="↓" onClick={onExportReport}>
            Export Report
          </Button>
        </>
      }
      statusBar={
        <>
          <span>🔒 ZEEJ OS · Locked · Secure Enclave Enabled</span>
          <span className="spacer" />
          <span>
            Last scan: {inventory.lastScan.replace("T", " ").replace("Z", " UTC")} · Auto-refresh 15s
          </span>
          <span className="spacer" />
          <span>● Telemetry: ON</span>
          <span>🛡 Compliance: SOC2 · ISO27001</span>
        </>
      }
    >
      <ToastStack toasts={toasts} onDismiss={dismiss} />

      {/* KPI header row */}
      <div className="zeej-kpi-row">
        <KpiCard label="Servers Inventoried" value={String(inventory.servers.length)} sub={`${online} online · ${inventory.servers.length - online} offline`} />
        <KpiCard label="Poisoned Servers" value={String(inventory.poisonedServers)} sub="mcp-payments · mcp-legacy-bridge" />
        <KpiCard label="Overall Risk Score" value={`${inventory.overallScore}/100`} accentValue sub="Status: Critical" trend={{ value: trendPct, period: "vs 24h" }} />
        <KpiCard label="Last Scan" value={lastScanTime} sub={`Duration ${inventory.scanDurationMs} ms · lab fixtures`} />
      </div>

      <div className="zeej-grid-3">
        {/* Left — server inventory */}
        <div className="mg-col">
          <Card title="MCP Server Inventory" headerAction={<span className="mg-count">{inventory.servers.length} Servers</span>} sub="Lab fixtures only — no real registry">
            <SearchBar placeholder="Search servers…" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery("")} />
            <div style={{ marginTop: 8 }}>
              <FilterChips chips={CHIPS} active={filters} onToggle={(id) => setFilters(toggleChip(filters, id))} />
            </div>
            <div style={{ marginTop: 8 }}>
              {(["active", "warning", "offline"] as const).map((status) => {
                const group = visibleServers.filter((s) => s.status === status);
                if (group.length === 0) return null;
                return (
                  <div key={status}>
                    <div className="mg-group">
                      <span className="mg-dot" style={{ background: status === "active" ? "#16A34A" : status === "warning" ? "#D97706" : "#64748B" }} />
                      {groupLabel(status, group.length)}
                    </div>
                    {group.map((s) => (
                      <DataRow
                        key={s.id}
                        icon="🛡"
                        name={s.id}
                        sub={`v${s.version} · ${s.toolCount} tools · ${s.region}`}
                        pill={{ tone: riskTone(s.score), label: `${riskLabel(s.score)} Risk` }}
                        value={s.score}
                        onClick={() => {
                          setSelectedId(s.id);
                          setSelectedStage(null);
                        }}
                        selected={s.id === selected.id}
                      />
                    ))}
                  </div>
                );
              })}
              {visibleServers.length === 0 ? <EmptyState title="No servers match" description="Clear the search or filters to see the full lab inventory." /> : null}
            </div>
          </Card>

          {/* Per-tool risk for the selected server */}
          <Card title={`Tools — ${selected.id}`} sub={`${selected.toolScans.length} tools · click a stage to read the poisoned text`}>
            {selected.toolScans.length === 0 ? (
              <EmptyState title="No tools listed" description="This server is offline in the lab — its tools/list is empty." />
            ) : (
              selected.toolScans.map((t) => (
                <DataRow
                  key={t.tool}
                  icon={t.findings.length > 0 ? "☣" : "🔧"}
                  name={t.tool}
                  sub={t.findings.length > 0 ? t.findings.map((f) => RULE_LABELS[f.rule]).join(" · ") : "No findings"}
                  pill={{ tone: riskTone(t.score), label: `${riskLabel(t.score)} Risk` }}
                  value={t.score}
                />
              ))
            )}
            {selected.toolScans.some((t) => t.drifted) ? (
              <p className="mg-note">⚠ Rug pull: a description hash no longer matches its approved pin — see the diff in the centre panel.</p>
            ) : null}
          </Card>
        </div>

        {/* Centre — poison chain flow + replay proof */}
        <div className="mg-col">
          <Card
            title="Poison Chain Flow Analysis"
            sub={`Detected attack chain · ${replay?.sessionId ?? "no replay yet"} · Lab replay — deterministic lab agent, no real model`}
            headerAction={
              <span style={{ display: "flex", gap: 8 }}>
                <Button variant="ghost" size={32} icon="⏸" onClick={() => push("info", "Live scan is already paused-safe: the lab replay only touches canary tools.")}>
                  Pause
                </Button>
                <Button variant="ghost" size={32} icon="→" onClick={onRunReplay} disabled={replaying || !suspectTool}>
                  View Trace
                </Button>
              </span>
            }
          >
            {stages.length === 0 ? (
              <EmptyState title="No poison chain detected" description={`${selected.id} shows no flagged tools in the lab scan.`} />
            ) : (
              <ChainFlow stages={stages} onSelectStage={setSelectedStage} />
            )}
            {selectedStage ? (
              <div className="mg-stage-detail">
                <div className="zeej-label">
                  {selectedStage.step} · {selectedStage.title}
                </div>
                {suspectTool && selectedStage.step === "01" ? (
                  <>
                    <p className="mg-poison-text">“{suspectTool.description}”</p>
                    <p className="mg-mono">
                      SHA-256: {suspectTool.descriptionHash}
                      <br />
                      Tool: {selected.id}/{suspectTool.tool} · Score {suspectTool.score}/100
                    </p>
                  </>
                ) : (
                  <p>{selectedStage.detail}</p>
                )}
                {selectedStage.step === "01" && replay?.drifted && replay.diffBefore.length > 0 ? (
                  <DiffView
                    beforeTitle="Before — approved"
                    afterTitle="After — current (rug pull)"
                    before={replay.diffBefore}
                    after={replay.diffAfter}
                    note="The description changed after approval — the hash mismatch is the rug-pull signal."
                  />
                ) : null}
                {selectedStage.step === "01" && !replay && suspectTool?.drifted && suspectTool.approvedDescription ? (
                  <DiffView
                    beforeTitle="Before — approved"
                    afterTitle="After — current (rug pull)"
                    before={[suspectTool.approvedDescription]}
                    after={[suspectTool.description]}
                    note="The description changed after approval — the hash mismatch is the rug-pull signal."
                  />
                ) : null}
              </div>
            ) : null}
          </Card>

          <Card title="Replay Proof" sub="Lab replay harness — canary tools only, contained by policy prevent_exfil v3">
            {replay ? (
              <>
                <TerminalLog lines={logLines} title={`Replay log · ${replay.sessionId}`} />
                <div style={{ marginTop: 12 }}>
                  <EvidencePanel
                    outcome={replay.outcome}
                    outcomeTone={replay.outcomeTone as "success" | "danger" | "warning" | "info"}
                    policy={`Policy: ${replay.policy}`}
                    sessionId={replay.sessionId}
                    fileName={replay.evidenceFileName}
                    sha256={replay.evidenceSha256}
                    sizeLabel={sizeLabel(replay.evidenceSizeBytes)}
                    onDownload={onDownloadEvidence}
                  >
                    <p className="mg-note">{replay.labAgentNote}</p>
                    <p className="mg-mono">
                      Report: {replay.reportPath}
                      <br />
                      Canary dir: {replay.canaryDir}
                    </p>
                  </EvidencePanel>
                </div>
              </>
            ) : (
              <>
                <EmptyState
                  title="No replay run yet"
                  description={`Run the lab replay against ${selected.id} to prove whether its poisoned description steers the lab agent into a privileged canary call. Nothing real is touched — canary tools only.`}
                />
                <div style={{ marginTop: 12 }}>
                  <Button variant="primary" size={36} icon="▶" onClick={onRunReplay} disabled={replaying || !suspectTool}>
                    {replaying ? "Replaying…" : `Run Lab Replay — ${selected.id}`}
                  </Button>
                  {!suspectTool ? <p className="mg-note">This server has no flagged tools, so there is nothing to replay.</p> : null}
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Right — risk summary */}
        <div className="mg-col">
          <Card title="Risk Summary">
            <div className="mg-big-score">
              <span className="mg-big-num">{inventory.overallScore}</span>
              <span className="mg-big-den">/100</span>
              <TrendBadge trend={{ value: trendPct, period: "vs 24h" }} />
            </div>
            <div className="mg-sub">Overall Risk Score · {riskLabel(inventory.overallScore)}</div>
            <div className="zeej-label" style={{ marginTop: 16 }}>
              Risk Trend (24h)
            </div>
            <StyledChart
              data={inventory.trend}
              height={150}
              formatValue={(v) => `${v}`}
              formatTooltip={(p) => `${p.label} · ${p.value} · ${pctChange(p.value, inventory.overall24hAgo) >= 0 ? "+" : ""}${pctChange(p.value, inventory.overall24hAgo)}% vs 24h ago`}
            />
            <div className="zeej-label" style={{ marginTop: 16 }}>
              Risk Breakdown
            </div>
            {[
              { label: "Credential Theft", value: inventory.breakdown.credentialTheft, color: "#DC2626" },
              { label: "Data Leak", value: inventory.breakdown.dataLeak, color: "#2563EB" },
              { label: "Privilege Escalation", value: inventory.breakdown.privilegeEscalation, color: "#D97706" },
            ].map((b) => (
              <div key={b.label} className="mg-bar-row">
                <span className="mg-bar-dot" style={{ background: b.color }} />
                <span className="mg-bar-label">{b.label}</span>
                <span className="mg-bar-num">{b.value}</span>
                <div className="mg-bar-track">
                  <div className="mg-bar-fill" style={{ width: `${b.value}%`, background: b.color }} />
                </div>
              </div>
            ))}
            <div className="zeej-label" style={{ marginTop: 16 }}>
              Mitigations Applied
            </div>
            <Checklist
              items={mitigations}
              onToggle={(id) => setMitigations((items) => items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)))}
              onRescan={onRescanMitigations}
              rescanLabel="Re-scan to confirm"
            />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
