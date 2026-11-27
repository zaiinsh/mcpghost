import { type PillTone } from "./StatusPill";
export interface FlowStage {
    step: string;
    title: string;
    detail: string;
    severity: PillTone;
    severityLabel: string;
    source?: string;
    target?: string;
    meta?: string;
}
export interface ChainFlowProps {
    stages: FlowStage[];
    onSelectStage?: (stage: FlowStage) => void;
}
/**
 * Horizontal staged flow (MCPGhost poison chain): 4 stage cards, each with
 * severity pill, title, detail, source/target lines. Click a stage to see
 * the exact poisoned description + hash (handled by the app).
 */
export declare function ChainFlow({ stages, onSelectStage }: ChainFlowProps): import("react").JSX.Element;
