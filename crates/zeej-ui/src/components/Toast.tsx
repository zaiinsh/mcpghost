import { useCallback, useRef, useState, type ReactNode } from "react";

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
export function Toast({ toast, onDismiss }: ToastProps) {
  const icon = toast.tone === "success" ? "✓" : toast.tone === "error" ? "✕" : "ℹ";
  return (
    <div className={`zeej-toast zeej-toast-${toast.tone}`} role="status">
      <span aria-hidden>{icon}</span>
      <span style={{ flex: 1 }}>{toast.message}</span>
      {onDismiss ? (
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss"
          style={{ border: "none", background: "transparent", color: "#94A3B8", cursor: "pointer" }}
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}

/** Fixed bottom-right toast stack. Pair with useToasts(). */
export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="zeej-toasts">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

export interface ToastsApi {
  toasts: ToastItem[];
  push: (tone: ToastTone, message: string) => void;
  dismiss: (id: number) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

/** Hook: const toasts = useToasts(); toasts.success("Scan complete"); <ToastStack …/> */
export function useToasts(): ToastsApi {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current++;
      setToasts((ts) => [...ts, { id, tone, message }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return {
    toasts,
    push,
    dismiss,
    success: (m: string) => push("success", m),
    error: (m: string) => push("error", m),
    info: (m: string) => push("info", m),
  };
}

export type { ReactNode };
