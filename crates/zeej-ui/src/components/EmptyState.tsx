import type { ReactNode } from "react";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Empty state with a next action — never a dead blank panel. */
export function EmptyState({ icon = "○", title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="zeej-empty">
      <div className="zeej-empty-icon" aria-hidden>{icon}</div>
      <div className="zeej-empty-title">{title}</div>
      {description ? <div style={{ fontSize: 13, marginBottom: 12 }}>{description}</div> : null}
      {actionLabel && onAction ? (
        <Button variant="primary" size={32} onClick={onAction}>{actionLabel}</Button>
      ) : null}
    </div>
  );
}
