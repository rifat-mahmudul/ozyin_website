"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  notify: (input: Omit<ToastItem, "id">) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (input: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { ...input, id }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss],
  );

  const success = useCallback(
    (title: string, description?: string) =>
      notify({ title, description, variant: "success" }),
    [notify],
  );

  const error = useCallback(
    (title: string, description?: string) =>
      notify({ title, description, variant: "error" }),
    [notify],
  );

  const info = useCallback(
    (title: string, description?: string) =>
      notify({ title, description, variant: "info" }),
    [notify],
  );

  return (
    <ToastContext.Provider value={{ notify, success, error, info }}>
      {children}
      {isClient &&
        toasts.length > 0 &&
        createPortal(
          <div
            aria-live="polite"
            className="pointer-events-none fixed right-4 bottom-20 z-[70] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 sm:bottom-6"
          >
            {toasts.map((item) => {
              const Icon =
                item.variant === "success"
                  ? CheckCircle2
                  : item.variant === "error"
                    ? AlertCircle
                    : Info;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "animate-modal-pop pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface px-4 py-3 shadow-xl",
                    item.variant === "success" && "border-emerald-200",
                    item.variant === "error" && "border-red-200",
                    item.variant === "info" && "border-border",
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      item.variant === "success" && "text-emerald-600",
                      item.variant === "error" && "text-red-600",
                      item.variant === "info" && "text-brand",
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    aria-label="Dismiss notification"
                    className="rounded p-0.5 text-zinc-400 hover:bg-surface-muted hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider.");
  }
  return ctx;
}
