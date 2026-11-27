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
/**
 * Interactive node/edge graph (AgentHound): pan via zoom buttons, minimap,
 * hover-highlight path, click-to-inspect, left-to-right critical path in
 * glowing blue. SVG — no graph library dependency.
 */
export declare function GraphCanvas({ nodes, edges, selectedId, onSelect, height }: GraphCanvasProps): import("react").JSX.Element;
