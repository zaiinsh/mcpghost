import type { ReactNode } from "react";
export interface TraceStep {
    title: string;
    body: ReactNode;
    /** banner shown at the top of the step, e.g. "WRONG ANSWER DETECTED" */
    banner?: {
        tone: "danger" | "warning" | "success" | "info";
        text: string;
    };
    meta?: string;
}
export interface TraceViewProps {
    /** e.g. "LAST QUERY · Nov 13, 11:55 · LATENCY 340ms" */
    header: string;
    steps: TraceStep[];
    /** 0–100 confidence meter shown under the last step */
    confidence?: {
        value: number;
        label: string;
    };
}
/**
 * Vertical retrieval trace (CorpusRoot): Query → Retrieved Doc → Answer →
 * Validation Diff, with confidence meters and banners.
 */
export declare function TraceView({ header, steps, confidence }: TraceViewProps): import("react").JSX.Element;
