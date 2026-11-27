export interface ChecklistItem {
    id: string;
    label: string;
    note?: string;
    done: boolean;
}
export interface ChecklistProps {
    items: ChecklistItem[];
    onToggle: (id: string) => void;
    /** optional re-scan action shown under the list */
    onRescan?: () => void;
    rescanLabel?: string;
}
/** Mitigation checklist with checked/unchecked states + re-scan action. */
export declare function Checklist({ items, onToggle, onRescan, rescanLabel }: ChecklistProps): import("react").JSX.Element;
