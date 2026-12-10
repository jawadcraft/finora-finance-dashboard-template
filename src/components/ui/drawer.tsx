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
  const widths = { sm: "drawer-sm", md: "drawer-md", lg: "drawer-lg" };

  return (
    <AnimatePresence>
      {open ? (
        <div className="drawer-layer">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="modal-backdrop"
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
            className={cn("drawer", widths[width])}
          >
            <div className="dialog-header">
              <div className="dialog-heading">
                {title ? (
                  <h2 id={titleId} className="dialog-title">
                    {title}
                  </h2>
                ) : null}
                {description ? <p className="dialog-description">{description}</p> : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="dialog-close"
              >
                <X />
              </button>
            </div>
            <div className="drawer-body">{children}</div>
            {footer ? <div className="dialog-footer">{footer}</div> : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
