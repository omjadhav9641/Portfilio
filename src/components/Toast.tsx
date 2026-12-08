"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

type ToastVariant = "success" | "info" | "error";

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setToast({ id: Date.now(), message, variant });
      timerRef.current = setTimeout(() => {
        setToast(null);
      }, 3000);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-5"
      >
        {toast ? (
          <button
            key={toast.id}
            type="button"
            role="status"
            onClick={() => setToast(null)}
            title="Dismiss notification"
            className="pointer-events-auto modal-enter flex items-center gap-2 rounded-full border border-border-hover bg-surface/95 px-4 py-2 text-xs font-medium text-text shadow-lg backdrop-blur-md transition-colors hover:border-accent/40"
          >
            {toast.variant === "success" ? (
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                aria-hidden="true"
              />
            ) : toast.variant === "error" ? (
              <AlertCircle
                className="h-3.5 w-3.5 shrink-0 text-accent-ink"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="h-3.5 w-3.5 shrink-0 text-accent-ink"
                aria-hidden="true"
              />
            )}
            <span>{toast.message}</span>
          </button>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
