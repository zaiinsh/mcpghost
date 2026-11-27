export type PillTone = "critical" | "high" | "medium" | "low" | "poisoned" | "clean" | "active" | "offline" | "warning" | "ok" | "info" | "neutral";
export interface StatusPillProps {
    tone: PillTone;
    label: string;
    /** show the leading dot (default true) */
    dot?: boolean;
}
/**
 * Small status pill, always with a dot. Semantic colours only:
 * Critical/Poisoned = red, High/Medium = amber, Low/Clean/Active = green.
 */
export declare function StatusPill({ tone, label, dot }: StatusPillProps): import("react").JSX.Element;
/** Map a 0–100 risk score to the locked pill tone. */
export declare function riskTone(score: number): PillTone;
/** Map a 0–100 risk score to its locked label. */
export declare function riskLabel(score: number): string;
