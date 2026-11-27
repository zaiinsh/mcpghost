export interface DiffViewProps {
    beforeTitle: string;
    afterTitle: string;
    /** lines of the "before" (trusted) side; wrap changed values in <strong> */
    before: string[];
    after: string[];
    /** short note under the diff, e.g. the numeric anomaly */
    note?: string;
}
/**
 * Before/after two-column diff: green trusted vs red injected, with the
 * changed values highlighted. Used by CorpusRoot (Source Diff) and
 * MCPGhost (description rug-pull diff).
 */
export declare function DiffView({ beforeTitle, afterTitle, before, after, note }: DiffViewProps): import("react").JSX.Element;
