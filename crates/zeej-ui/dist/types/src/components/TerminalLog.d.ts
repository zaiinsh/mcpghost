export type LogLevel = "INFO" | "WARN" | "ERROR" | "SUCCESS";
export interface LogLine {
    time: string;
    level: LogLevel;
    message: string;
}
export interface TerminalLogProps {
    lines: LogLine[];
    /** show Copy + Download buttons (default true) */
    actions?: boolean;
    title?: string;
}
/** Dark terminal panel: colour-coded INFO/WARN/ERROR/SUCCESS lines + timestamps. */
export declare function TerminalLog({ lines, actions, title }: TerminalLogProps): import("react").JSX.Element;
