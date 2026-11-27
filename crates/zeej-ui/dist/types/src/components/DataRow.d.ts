import type { ReactNode } from "react";
import { type PillTone } from "./StatusPill";
export interface DataRowProps {
    /** glyph / emoji icon, e.g. "🛡" — rendered in the blue icon tile */
    icon?: ReactNode;
    name: string;
    sub?: string;
    /** status pill on the right */
    pill?: {
        tone: PillTone;
        label: string;
    };
    /** right-aligned tabular number (risk score, count, …) */
    value?: string | number;
    valueAccent?: boolean;
    /** small coloured dot before the name (inventory status) */
    dotColor?: string;
    onClick?: () => void;
    selected?: boolean;
}
/**
 * Structured data row: icon + name + sub-label (left), pill + right-aligned
 * number (right), hairline divider. Replaces plain text lists.
 */
export declare function DataRow({ icon, name, sub, pill, value, valueAccent, dotColor, onClick, selected, }: DataRowProps): import("react").JSX.Element;
