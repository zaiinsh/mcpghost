import type { ReactNode } from "react";
export interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}
/** Empty state with a next action — never a dead blank panel. */
export declare function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps): import("react").JSX.Element;
