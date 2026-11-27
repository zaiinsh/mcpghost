import type { ButtonHTMLAttributes, ReactNode } from "react";
export type ButtonVariant = "primary" | "ghost" | "danger";
export type ButtonSize = 32 | 36;
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** crisp vector icon / glyph shown before the label, e.g. "↓" or "▶" */
    icon?: ReactNode;
}
/**
 * Locked control: 32px or 36px high, 14px horizontal padding, icon + text.
 * Primary (blue) / Ghost (border) / Danger (red). §5.1
 */
export declare function Button({ variant, size, icon, children, className, ...rest }: ButtonProps): import("react").JSX.Element;
