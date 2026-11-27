import type { InputHTMLAttributes } from "react";
export interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
    /** placeholder, e.g. "Search agents, paths, nodes…" */
    placeholder?: string;
    /** show the ⌘K hint (default false — only in the app header) */
    showKbd?: boolean;
    onClear?: () => void;
}
/** Search input: 36px high, white, 1px border, focus ring in accent blue. */
export declare function SearchBar({ placeholder, showKbd, onClear, value, ...rest }: SearchBarProps): import("react").JSX.Element;
