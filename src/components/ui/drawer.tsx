"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = "md",
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: "sm" | "md" | "lg";
}) {
  const titleId = useId();
  const trapRef = useFocusTrap<HTMLDivElement>(open, onClose);
  const widths = { sm: "fin-sm-max-w-sm", md: "fin-sm-max-w-md", lg: "fin-sm-max-w-xl" };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fin-fixed fin-inset-0 fin-z-100">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fin-absolute fin-inset-0 fin-cursor-default fin-bg-ink-40 fin-backdrop-blur-3px"
          />
          <motion.div
            ref={trapRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "fin-absolute fin-inset-y-0 fin-right-0 fin-flex fin-w-full fin-flex-col fin-overflow-hidden fin-bg-surface fin-shadow-float fin-sm-rounded-l-card",
              widths[width],
            )}
          >
            <div className="fin-flex fin-items-start fin-justify-between fin-gap-4 fin-px-5 fin-pb-4 fin-pt-5 fin-sm-px-6 fin-sm-pt-6">
              <div className="fin-min-w-0">
                {title ? (
                  <h2 id={titleId} className="fin-text-lg fin-font-extrabold fin-tracking-tight fin-text-ink">
                    {title}
                  </h2>
                ) : null}
                {description ? (
                  <p className="fin-mt-1 fin-text-xs fin-leading-5 fin-text-muted">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="fin-rounded-full fin-p-2 fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
              >
                <X className="fin-h-4 fin-w-4" />
              </button>
            </div>
            <div className="fin-min-h-0 fin-flex-1 fin-overflow-y-auto fin-px-5 fin-pb-6 fin-sm-px-6">{children}</div>
            {footer ? (
              <div className="fin-flex fin-flex-wrap fin-items-center fin-justify-end fin-gap-2 fin-border-t fin-border-ink-0-06 fin-bg-surface fin-px-5 fin-py-4 fin-sm-px-6">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
