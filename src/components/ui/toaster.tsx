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
  success: "toast-icon-success",
  error: "toast-icon-error",
  info: "toast-icon-info",
  warning: "toast-icon-warning",
};

export function Toaster() {
  const toasts = useUIStore((state) => state.toasts);
  const removeToast = useUIStore((state) => state.removeToast);

  return (
    <div aria-live="polite" aria-atomic="false" className="toaster">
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
              className="toast"
              role="status"
            >
              <Icon className={cn("toast-icon", STYLES[toast.variant])} />
              <div className="toast-content">
                <p className="toast-title">{toast.title}</p>
                {toast.description ? <p className="toast-description">{toast.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="toast-dismiss"
                aria-label="Dismiss notification"
              >
                <X />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
