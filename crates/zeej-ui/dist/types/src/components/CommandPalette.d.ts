export interface PaletteItem {
    id: string;
    group: string;
    label: string;
    hint?: string;
    icon?: string;
    run: () => void;
}
export interface CommandPaletteProps {
    items: PaletteItem[];
    open: boolean;
    onClose: () => void;
    /** placeholder in the input */
    placeholder?: string;
}
/**
 * Raycast-style Cmd+K palette: jump to any screen, run any pre-built query,
 * recent items. Apps wire ⌘K/Ctrl+K to open it; Esc closes.
 */
export declare function CommandPalette({ items, open, onClose, placeholder }: CommandPaletteProps): import("react").JSX.Element | null;
/** Hook: open the palette on Cmd+K / Ctrl+K. Returns [open, setOpen]. */
export declare function useCommandPalette(): [boolean, (v: boolean) => void];
