import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  /** small right-aligned header slot (count badge, actions, …) */
  headerAction?: ReactNode;
  sub?: string;
  /** subtle lift on hover (default false — only for clickable cards) */
  hover?: boolean;
  /** 16px (default) or 20px internal padding */
  pad?: 16 | 20;
}

/**
 * Elevated container: 16–20px padding, 8px radius, 1px subtle border.
 * Every logical group lives inside one. Spacing is enforced here, not by hand.
 */
export function Card({
  title,
  headerAction,
  sub,
  hover = false,
  pad = 16,
  children,
  className = "",
  style,
  ...rest
}: CardProps) {
  return (
    <div
      className={`zeej-card ${hover ? "zeej-card-hover" : ""} ${className}`.trim()}
      style={{ padding: pad === 20 ? "var(--zeej-card-pad-lg)" : undefined, ...style }}
      {...rest}
    >
      {title || headerAction ? (
        <div className="zeej-card-head">
          <div>
            {title ? <h3 className="zeej-card-header">{title}</h3> : null}
            {sub ? <p className="zeej-card-sub">{sub}</p> : null}
          </div>
          {headerAction}
        </div>
      ) : null}
      {children}
    </div>
  );
}
