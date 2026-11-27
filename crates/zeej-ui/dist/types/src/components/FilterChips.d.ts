export interface FilterChip {
    id: string;
    label: string;
}
export interface FilterChipsProps {
    chips: FilterChip[];
    active: string[];
    onToggle: (id: string) => void;
    /** single-select mode: toggling one clears the others */
    single?: boolean;
}
/** Pill filter chips (Type / Risk / Date / Status …). Active = solid blue. */
export declare function FilterChips({ chips, active, onToggle, single }: FilterChipsProps): import("react").JSX.Element;
/** Small helper for single-select chip state (used by the demo + apps). */
export declare function toggleChip(active: string[], id: string, single?: boolean): string[];
