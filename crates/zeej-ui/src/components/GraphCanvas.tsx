import { useState } from "react";

export type GraphNodeKind = "agent" | "tool" | "data" | "credential" | "target";

export interface GraphNode {
  id: string;
  label: string;
  sub?: string;
  kind: GraphNodeKind;
  /** position in a 640×360 canvas */
  x: number;
  y: number;
  critical?: boolean;
}

export interface GraphEdge {
  from: string;
  to: string;
  critical?: boolean;
}

export interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  height?: number;
}

const KIND_ICON: Record<GraphNodeKind, string> = {
  agent: "👤",
  tool: "🔧",
  data: "🗄",
  credential: "🔑",
  target: "🛡",
};

/**
 * Interactive node/edge graph (AgentHound): pan via zoom buttons, minimap,
 * hover-highlight path, click-to-inspect, left-to-right critical path in
 * glowing blue. SVG — no graph library dependency.
 */
export function GraphCanvas({ nodes, edges, selectedId, onSelect, height = 360 }: GraphCanvasProps) {
  const [zoom, setZoom] = useState(1);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const nodeW = 132;
  const nodeH = 34;

  const isOnHoverPath = (edge: GraphEdge) =>
    hoverId !== null && (edge.from === hoverId || edge.to === hoverId);

  const edgePath = (a: GraphNode, b: GraphNode) => {
    const x1 = a.x + nodeW / 2;
    const y1 = a.y + nodeH / 2;
    const x2 = b.x + nodeW / 2;
    const y2 = b.y + nodeH / 2;
    const mx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
  };

  const criticalCount = edges.filter((e) => e.critical).length;

  return (
    <div className="zeej-graph" style={{ height }}>
      <svg
        viewBox={`0 0 640 360`}
        style={{ transform: `scale(${zoom})`, transformOrigin: "center", transition: "transform 0.2s ease" }}
      >
        {edges.map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          const hot = e.critical || isOnHoverPath(e);
          return (
            <path
              key={i}
              d={edgePath(a, b)}
              fill="none"
              stroke={hot ? "#2563EB" : "#94A3B8"}
              strokeWidth={hot ? 2.5 : 1.25}
              strokeOpacity={hot ? 0.9 : 0.5}
            />
          );
        })}
        {nodes.map((n) => (
          <g
            key={n.id}
            className={`zeej-graph-node ${n.critical ? "zeej-graph-node-critical" : ""}`}
            transform={`translate(${n.x}, ${n.y})`}
            onClick={() => onSelect?.(n.id)}
            onMouseEnter={() => setHoverId(n.id)}
            onMouseLeave={() => setHoverId(null)}
            opacity={hoverId !== null && hoverId !== n.id && !edges.some((e) => (e.from === hoverId && e.to === n.id) || (e.to === hoverId && e.from === n.id)) ? 0.45 : 1}
          >
            <rect width={nodeW} height={nodeH} rx={8} style={selectedId === n.id ? { stroke: "#2563EB", strokeWidth: 2.5 } : undefined} />
            <text x={10} y={n.sub ? 15 : 22}>{KIND_ICON[n.kind]} {n.label}</text>
            {n.sub ? <text x={10} y={28} style={{ fontSize: 10, fill: "#64748B" }}>{n.sub}</text> : null}
          </g>
        ))}
      </svg>
      <div className="zeej-graph-controls">
        <button type="button" className="zeej-mini-btn" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(2)))}>＋</button>
        <button type="button" className="zeej-mini-btn" onClick={() => setZoom(1)}>Fit</button>
        <button type="button" className="zeej-mini-btn" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(2)))}>－</button>
      </div>
      <svg className="zeej-graph-minimap" width="120" height="68" viewBox="0 0 640 360" aria-hidden>
        <rect x="0" y="0" width="640" height="360" fill="#EFF6FF" />
        {edges.map((e, i) => {
          const a = byId.get(e.from);
          const b = byId.get(e.to);
          if (!a || !b) return null;
          return <line key={i} x1={a.x + 66} y1={a.y + 17} x2={b.x + 66} y2={b.y + 17} stroke={e.critical ? "#2563EB" : "#CBD5E1"} strokeWidth={e.critical ? 3 : 1.5} />;
        })}
        {nodes.map((n) => (
          <circle key={n.id} cx={n.x + 66} cy={n.y + 17} r={n.critical ? 7 : 5} fill={n.critical ? "#2563EB" : "#94A3B8"} />
        ))}
      </svg>
      <div className="zeej-graph-stats zeej-num">
        {edges.length} edges · {nodes.length} nodes · {criticalCount} critical hops
      </div>
    </div>
  );
}
