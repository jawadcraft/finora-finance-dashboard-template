"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useUIStore, type ToastVariant } from "@/store/ui-store";
import { cn } from "@/lib/utils";

const ICONS: Record<ToastVariant, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: TriangleAlert,
};

const STYLES: Record<ToastVariant, string> = {
  success: "fin-text-positive",
  error: "fin-text-negative",
  info: "fin-text-accent-strong",
  warning: "fin-text-8a6a1f fin-dark-text-sand",
};

export function Toaster() {
  const toasts = useUIStore((state) => state.toasts);
  const removeToast = useUIStore((state) => state.removeToast);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fin-pointer-events-none fin-fixed fin-inset-x-3 fin-bottom-3 fin-z-120 fin-flex fin-flex-col fin-items-end fin-gap-2 fin-sm-inset-x-auto fin-sm-bottom-5 fin-sm-right-5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.variant];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fin-pointer-events-auto fin-flex fin-w-full fin-max-w-sm fin-items-start fin-gap-3 fin-rounded-2xl fin-border fin-border-ink-10 fin-bg-surface fin-p-4 fin-shadow-pop"
              role="status"
            >
              <Icon className={cn("fin-mt-0-5 fin-h-5 fin-w-5 fin-shrink-0", STYLES[toast.variant])} />
              <div className="fin-min-w-0 fin-flex-1">
                <p className="fin-text-sm fin-font-bold fin-leading-5 fin-text-ink">{toast.title}</p>
                {toast.description ? (
                  <p className="fin-mt-0-5 fin-text-xs fin-leading-5 fin-text-muted">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="fin-rounded-full fin-p-1 fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
                aria-label="Dismiss notification"
              >
                <X className="fin-h-3-5 fin-w-3-5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
