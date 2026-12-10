"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";

const SIZES = {
  sm: "fin-sm-max-w-md",
  md: "fin-sm-max-w-lg",
  lg: "fin-sm-max-w-2xl",
  xl: "fin-sm-max-w-4xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  hideClose,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: keyof typeof SIZES;
  className?: string;
  hideClose?: boolean;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const trapRef = useFocusTrap<HTMLDivElement>(open, onClose);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fin-fixed fin-inset-0 fin-z-100 fin-flex fin-items-end fin-justify-center fin-sm-items-center fin-sm-p-6">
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
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              "fin-relative fin-flex fin-max-h-92dvh fin-w-full fin-flex-col fin-overflow-hidden fin-rounded-t-card fin-bg-surface fin-shadow-float fin-sm-rounded-card",
              SIZES[size],
              className,
            )}
          >
            {title || !hideClose ? (
              <div className="fin-flex fin-items-start fin-justify-between fin-gap-4 fin-px-5 fin-pb-4 fin-pt-5 fin-sm-px-6 fin-sm-pt-6">
                <div className="fin-min-w-0">
                  {title ? (
                    <h2 id={titleId} className="fin-text-lg fin-font-extrabold fin-tracking-tight fin-text-ink">
                      {title}
                    </h2>
                  ) : null}
                  {description ? (
                    <p id={descriptionId} className="fin-mt-1 fin-text-xs fin-leading-5 fin-text-muted">
                      {description}
                    </p>
                  ) : null}
                </div>
                {!hideClose ? (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="fin-rounded-full fin-p-2 fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
                  >
                    <X className="fin-h-4 fin-w-4" />
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className="fin-min-h-0 fin-flex-1 fin-overflow-y-auto fin-px-5 fin-pb-5 fin-sm-px-6 fin-sm-pb-6">{children}</div>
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
