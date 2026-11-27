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
export declare function Card({ title, headerAction, sub, hover, pad, children, className, style, ...rest }: CardProps): import("react").JSX.Element;
