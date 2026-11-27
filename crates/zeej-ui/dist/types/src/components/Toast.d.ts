import { type ReactNode } from "react";
export type ToastTone = "success" | "error" | "info";
export interface ToastItem {
    id: number;
    tone: ToastTone;
    message: string;
}
export interface ToastStackProps {
    toasts: ToastItem[];
    onDismiss?: (id: number) => void;
}
export interface ToastProps {
    toast: ToastItem;
    onDismiss?: (id: number) => void;
}
/** Single toast row (dark badge). Rendered by ToastStack. */
export declare function Toast({ toast, onDismiss }: ToastProps): import("react").JSX.Element;
/** Fixed bottom-right toast stack. Pair with useToasts(). */
export declare function ToastStack({ toasts, onDismiss }: ToastStackProps): import("react").JSX.Element | null;
export interface ToastsApi {
    toasts: ToastItem[];
    push: (tone: ToastTone, message: string) => void;
    dismiss: (id: number) => void;
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
}
/** Hook: const toasts = useToasts(); toasts.success("Scan complete"); <ToastStack …/> */
export declare function useToasts(): ToastsApi;
export type { ReactNode };
