import type { ReactNode } from "react";
export type OutcomeTone = "success" | "danger" | "warning" | "info";
export interface EvidencePanelProps {
    /** e.g. "Blocked & Contained" */
    outcome: string;
    outcomeTone?: OutcomeTone;
    /** e.g. "Policy: prevent_exfil v3" */
    policy?: string;
    sessionId: string;
    fileName: string;
    sha256: string;
    sizeLabel: string;
    onDownload?: () => void;
    children?: ReactNode;
}
/**
 * Evidence file row (filename + SHA-256 + size) + Download, outcome banner,
 * session ID. Used by all three apps for the chain-of-custody proof.
 */
export declare function EvidencePanel({ outcome, outcomeTone, policy, sessionId, fileName, sha256, sizeLabel, onDownload, children, }: EvidencePanelProps): import("react").JSX.Element;
